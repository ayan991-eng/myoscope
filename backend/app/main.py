import json
import os
import time
from collections import defaultdict
from contextlib import asynccontextmanager
from datetime import datetime, timedelta, timezone

from fastapi import Depends, FastAPI, Header, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.database import get_connection, init_db, seed_demo_data_if_empty
from app.engines.form_engine import analyze_form, load_rules
from app.engines.muscle_engine import get_weekly_muscle_bias
from app.engines.nutrition_engine import calculate_nutrition
from app.engines.risk_engine import evaluate_injury_risk, log_pain_and_get_substitute
from app.models import FormAnalysisRequest, NutritionRequest, PainLogRequest, WorkoutLogCreate

ALLOWED_ORIGINS = os.getenv(
    "MYOSCOPE_ALLOWED_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173",
).split(",")

API_KEY = os.getenv("MYOSCOPE_API_KEY", "")
RATE_LIMIT_MAX = 60
RATE_LIMIT_WINDOW_SEC = 60
_rate_buckets: dict[str, list[float]] = defaultdict(list)


def require_api_key(x_api_key: str | None = Header(default=None)) -> None:
    """Enforce X-API-Key when MYOSCOPE_API_KEY is configured in the environment."""
    if API_KEY and x_api_key != API_KEY:
        raise HTTPException(status_code=401, detail="Invalid or missing API key")


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    seed_demo_data_if_empty()
    yield


app = FastAPI(
    title="MyoScope API",
    description="Shared data model & four intelligences: Form Analysis, Muscle-Bias Map, Injury-Risk Engine, Goal Nutrition.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in ALLOWED_ORIGINS if o.strip()],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "X-API-Key"],
)


@app.middleware("http")
async def security_and_rate_limit_middleware(request: Request, call_next):
    client_ip = request.client.host if request.client else "unknown"
    now = time.monotonic()
    bucket = _rate_buckets[client_ip]
    _rate_buckets[client_ip] = [t for t in bucket if now - t < RATE_LIMIT_WINDOW_SEC]
    if len(_rate_buckets[client_ip]) >= RATE_LIMIT_MAX:
        return JSONResponse(status_code=429, content={"detail": "Rate limit exceeded. Try again shortly."})
    _rate_buckets[client_ip].append(now)

    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "no-referrer"
    return response


@app.get("/api/health")
def health_check() -> dict:
    return {"status": "ok", "service": "myoscope-api"}


@app.get("/api/rules")
def get_rules() -> dict:
    return load_rules()


@app.post("/api/form/analyze", dependencies=[Depends(require_api_key)])
def post_form_analyze(req: FormAnalysisRequest) -> dict:
    result = analyze_form(req)
    if req.save_to_log:
        conn = get_connection()
        try:
            fault_ids = [f.id for f in result.faults]
            cur = conn.execute(
                """
                INSERT INTO workout_sessions (exercise, sets, reps, faults_json, created_at)
                VALUES (%s, %s, %s, %s, %s)
                """,
                (
                    req.exercise,
                    req.sets,
                    req.reps_per_set,
                    json.dumps(fault_ids),
                    datetime.now(timezone.utc).isoformat(),
                ),
            )
            result.saved_session_id = cur.fetchone()[0] if hasattr(cur, "fetchone") else cur.lastrowid
            conn.commit()
        finally:
            conn.close()
    return result.model_dump()


@app.get("/api/sessions", dependencies=[Depends(require_api_key)])
def list_sessions(limit: int = Query(default=12, ge=1, le=100)) -> list[dict]:
    rows = execute_query(
        "SELECT id, exercise, sets, reps, faults_json, created_at FROM workout_sessions ORDER BY created_at DESC LIMIT %s",
        (limit,),
        fetch=True,
    )
    return [
        {
            "id": r["id"],
            "exercise": r["exercise"],
            "sets": r["sets"],
            "reps": r["reps"],
            "faults": json.loads(r["faults_json"]) if isinstance(r, dict) else json.loads(r[4]),
            "created_at": r["created_at"],
        }
        for r in rows
    ]


@app.post("/api/sessions", dependencies=[Depends(require_api_key)])
def create_session(req: WorkoutLogCreate) -> dict:
    conn = get_connection()
    try:
        ts = (datetime.now(timezone.utc) + timedelta(weeks=req.week_offset)).isoformat()
        cur = conn.execute(
            """
            INSERT INTO workout_sessions (exercise, sets, reps, faults_json, created_at)
            VALUES (%s, %s, %s, %s, %s)
            """,
            (req.exercise, req.sets, req.reps, json.dumps(req.faults), ts),
        )
        session_id = cur.fetchone()[0] if hasattr(cur, "fetchone") else cur.lastrowid
        conn.commit()
    finally:
        conn.close()
    return {"id": session_id, "exercise": req.exercise, "sets": req.sets, "reps": req.reps, "faults": req.faults}


@app.get("/api/muscles/weekly", dependencies=[Depends(require_api_key)])
def get_muscles_weekly() -> dict:
    return get_weekly_muscle_bias()


@app.get("/api/risk/status", dependencies=[Depends(require_api_key)])
def get_risk_status() -> dict:
    return evaluate_injury_risk()


@app.post("/api/risk/pain", dependencies=[Depends(require_api_key)])
def post_pain_log(req: PainLogRequest) -> dict:
    return log_pain_and_get_substitute(req)


@app.get("/api/nutrition/current", dependencies=[Depends(require_api_key)])
def get_current_nutrition() -> dict:
    rows = execute_query(
        "SELECT * FROM nutrition_profiles ORDER BY id DESC LIMIT 1",
        fetch=True,
    )
    if not rows:
        return {}
    r = rows[0]
    return {
        "age": r["age"],
        "sex": r["sex"],
        "height_cm": r["height_cm"],
        "weight_kg": r["weight_kg"],
        "activity_level": r["activity_level"],
        "goal": r["goal"],
        "bmr": r["bmr"],
        "tdee": r["tdee"],
        "target_calories": r["target_calories"],
        "macros": {
            "protein_g": r["protein_g"],
            "carbs_g": r["carbs_g"],
            "fat_g": r["fat_g"],
        },
    }


@app.post("/api/nutrition/calculate", dependencies=[Depends(require_api_key)])
def post_nutrition_calculate(req: NutritionRequest) -> dict:
    res = calculate_nutrition(req)
    conn = get_connection()
    try:
        execute_many(
            """
            INSERT INTO nutrition_profiles
            (age, sex, height_cm, weight_kg, activity_level, goal, bmr, tdee, target_calories, protein_g, carbs_g, fat_g, created_at)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """,
            [
                (
                    req.age,
                    req.sex,
                    req.height_cm,
                    req.weight_kg,
                    req.activity_level,
                    req.goal,
                    res["bmr"],
                    res["tdee"],
                    res["target_calories"],
                    res["macros"]["protein_g"],
                    res["macros"]["carbs_g"],
                    res["macros"]["fat_g"],
                    datetime.now(timezone.utc).isoformat(),
                )
            ],
        )
    finally:
        conn.close()
    return res
