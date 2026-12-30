from datetime import datetime, timedelta, timezone
from app.database import get_connection

# Published-style muscle activation weights (primary=1.0, secondary=0.5)
EXERCISE_MUSCLE_MAP = {
    "squat": {"pattern": "legs", "weights": {"quads": 1.0, "glutes": 0.9, "hamstrings": 0.4, "core": 0.5, "lower_back": 0.4}},
    "pushup": {"pattern": "push", "weights": {"chest": 1.0, "triceps": 0.7, "front_delts": 0.6, "core": 0.4}},
    "bench_press": {"pattern": "push", "weights": {"chest": 1.0, "triceps": 0.7, "front_delts": 0.6}},
    "overhead_press": {"pattern": "push", "weights": {"front_delts": 1.0, "triceps": 0.7, "core": 0.4}},
    "pullup": {"pattern": "pull", "weights": {"lats": 1.0, "biceps": 0.7, "rear_delts": 0.5, "core": 0.3}},
    "row": {"pattern": "pull", "weights": {"lats": 1.0, "rear_delts": 0.7, "biceps": 0.6, "lower_back": 0.4}},
    "deadlift": {"pattern": "pull", "weights": {"hamstrings": 0.9, "glutes": 0.9, "lower_back": 0.8, "lats": 0.4}},
}

ALL_MUSCLES = ["chest", "front_delts", "triceps", "lats", "rear_delts", "biceps", "quads", "hamstrings", "glutes", "core", "lower_back"]


def get_weekly_muscle_bias() -> dict:
    conn = get_connection()
    since = (datetime.now(timezone.utc) - timedelta(days=7)).isoformat()
    rows = conn.execute(
        "SELECT exercise, sets, reps FROM workout_sessions WHERE created_at >= ?",
        (since,),
    ).fetchall()
    conn.close()

    scores = {m: 0.0 for m in ALL_MUSCLES}
    push_sets = 0
    pull_sets = 0
    leg_sets = 0

    for row in rows:
        ex = row["exercise"].lower()
        sets = int(row["sets"])
        cfg = EXERCISE_MUSCLE_MAP.get(ex)
        if not cfg:
            continue
        if cfg["pattern"] == "push":
            push_sets += sets
        elif cfg["pattern"] == "pull":
            pull_sets += sets
        elif cfg["pattern"] == "legs":
            leg_sets += sets

        for muscle, weight in cfg["weights"].items():
            scores[muscle] = round(scores[muscle] + sets * weight, 1)

    max_score = max(scores.values()) if scores else 1.0
    max_score = max(max_score, 1.0)

    muscles_out = [
        {
            "muscle": m,
            "weighted_sets": scores[m],
            "intensity": round(scores[m] / max_score, 2),
        }
        for m in ALL_MUSCLES
    ]
    muscles_out.sort(key=lambda x: x["weighted_sets"], reverse=True)

    ratio = round(push_sets / pull_sets, 2) if pull_sets > 0 else float(push_sets)
    undertrained = [m["muscle"] for m in muscles_out if m["weighted_sets"] < 3.0]

    return {
        "window_days": 7,
        "push_sets": push_sets,
        "pull_sets": pull_sets,
        "leg_sets": leg_sets,
        "push_pull_ratio": ratio,
        "muscles": muscles_out,
        "undertrained": undertrained[:4],
    }
