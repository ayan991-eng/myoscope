from fastapi.testclient import TestClient
from app.database import init_db
from app.engines.form_engine import compute_angle
from app.engines.nutrition_engine import calculate_nutrition
from app.main import app
from app.models import NutritionRequest, Point2D

init_db()
client = TestClient(app)


def test_compute_angle_right_angle():
    angle = compute_angle(Point2D(x=0, y=1), Point2D(x=0, y=0), Point2D(x=1, y=0))
    assert angle == 90.0


def test_squat_fault_detection():
    payload = {
        "exercise": "squat",
        "sets": 3,
        "reps_per_set": 8,
        "save_to_log": False,
        "frames": [
            {"frame_index": 1, "hip": {"x": 0.4, "y": 0.3}, "knee": {"x": 0.5, "y": 0.6}, "ankle": {"x": 0.5, "y": 0.9}, "valgus_deg": 4.0},
            {"frame_index": 2, "hip": {"x": 0.3, "y": 0.6}, "knee": {"x": 0.55, "y": 0.65}, "ankle": {"x": 0.5, "y": 0.9}, "valgus_deg": 12.5},
            {"frame_index": 3, "hip": {"x": 0.4, "y": 0.3}, "knee": {"x": 0.5, "y": 0.6}, "ankle": {"x": 0.5, "y": 0.9}, "valgus_deg": 3.0},
        ],
    }
    res = client.post("/api/form/analyze", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["is_clean"] is False
    assert any(f["id"] == "squat_knee_valgus" for f in data["faults"])


def test_nutrition_mifflin_st_jeor():
    res = calculate_nutrition(
        NutritionRequest(
            age=25,
            sex="male",
            height_cm=180,
            weight_kg=80,
            activity_level="moderate",
            goal="cut",
        )
    )
    assert res["bmr"] == 1805.0
    assert res["macros"]["protein_g"] == 176


def test_endpoints_smoke():
    health = client.get("/api/health")
    assert health.status_code == 200
    assert health.headers.get("X-Content-Type-Options") == "nosniff"
    assert health.headers.get("X-Frame-Options") == "DENY"
    assert client.get("/api/muscles/weekly").status_code == 200
    assert client.get("/api/risk/status").status_code == 200
    pain_res = client.post("/api/risk/pain", json={"area": "knee", "severity": "moderate"})
    assert pain_res.status_code == 200
    assert pain_res.json()["is_medical_stop"] is False


def test_input_validation_bounds():
    # Reject out-of-range limit query parameter
    assert client.get("/api/sessions?limit=5000").status_code == 422
    # Reject unallowed exercise name
    assert client.post("/api/sessions", json={"exercise": "invalid_ex", "sets": 3, "reps": 8}).status_code == 422
