import json
import math
from pathlib import Path
from app.models import FaultResult, FormAnalysisRequest, FormAnalysisResponse, Point2D

RULES_PATH = Path(__file__).resolve().parent.parent / "rules" / "form_rules.json"


def load_rules() -> dict:
    with open(RULES_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


def compute_angle(a: Point2D, b: Point2D, c: Point2D) -> float:
    """Compute angle ABC in degrees using θ = arccos(A·B / |A||B|)."""
    v1x, v1y = a.x - b.x, a.y - b.y
    v2x, v2y = c.x - b.x, c.y - b.y

    mag1 = math.hypot(v1x, v1y)
    mag2 = math.hypot(v2x, v2y)
    if mag1 == 0 or mag2 == 0:
        return 180.0

    cos_theta = max(-1.0, min(1.0, (v1x * v2x + v1y * v2y) / (mag1 * mag2)))
    return round(math.degrees(math.acos(cos_theta)), 1)


def analyze_form(req: FormAnalysisRequest) -> FormAnalysisResponse:
    rules_data = load_rules()
    ex_cfg = rules_data["exercises"][req.exercise]
    depth_limit = float(ex_cfg["depth_limit_deg"])

    angle_series = []
    knee_angles = []
    hip_angles = []
    elbow_angles = []
    body_line_angles = []
    max_valgus = 0.0
    max_elbow_flare = 0.0

    for frame in req.frames:
        knee_deg = compute_angle(frame.hip, frame.knee, frame.ankle)
        knee_angles.append(knee_deg)
        max_valgus = max(max_valgus, frame.valgus_deg)
        max_elbow_flare = max(max_elbow_flare, frame.elbow_flare_deg)

        if frame.shoulder:
            hip_deg = compute_angle(frame.shoulder, frame.hip, frame.knee)
            hip_angles.append(hip_deg)
            body_deg = compute_angle(frame.shoulder, frame.hip, frame.ankle)
            body_line_angles.append(body_deg)
        else:
            hip_angles.append(120.0)
            body_line_angles.append(175.0)

        if frame.shoulder and frame.elbow and frame.wrist:
            elbow_deg = compute_angle(frame.shoulder, frame.elbow, frame.wrist)
        else:
            elbow_deg = knee_deg  # Fallback if upper landmarks omitted
        elbow_angles.append(elbow_deg)

        primary_deg = knee_deg if req.exercise == "squat" else elbow_deg
        angle_series.append(
            {
                "frame": frame.frame_index,
                "angle_deg": primary_deg,
                "depth_limit_deg": depth_limit,
            }
        )

    metrics = {
        "min_knee_angle": min(knee_angles),
        "min_hip_angle": min(hip_angles),
        "valgus_deg": max_valgus,
        "min_elbow_angle": min(elbow_angles),
        "max_elbow_flare_deg": max_elbow_flare,
        "min_body_line_deg": min(body_line_angles),
    }

    faults: list[FaultResult] = []
    if req.exercise == "squat":
        if metrics["min_knee_angle"] > 100:
            r = ex_cfg["rules"][0]
            faults.append(FaultResult(**r, measured_value=metrics["min_knee_angle"]))
        if metrics["valgus_deg"] >= 10:
            r = ex_cfg["rules"][1]
            faults.append(FaultResult(**r, measured_value=metrics["valgus_deg"]))
        if metrics["min_hip_angle"] < 55:
            r = ex_cfg["rules"][2]
            faults.append(FaultResult(**r, measured_value=metrics["min_hip_angle"]))
        min_primary = metrics["min_knee_angle"]
    else:
        if metrics["max_elbow_flare_deg"] > 70:
            r = ex_cfg["rules"][0]
            faults.append(FaultResult(**r, measured_value=metrics["max_elbow_flare_deg"]))
        if metrics["min_body_line_deg"] < 160:
            r = ex_cfg["rules"][1]
            faults.append(FaultResult(**r, measured_value=metrics["min_body_line_deg"]))
        if metrics["min_elbow_angle"] > 105:
            r = ex_cfg["rules"][2]
            faults.append(FaultResult(**r, measured_value=metrics["min_elbow_angle"]))
        min_primary = metrics["min_elbow_angle"]

    return FormAnalysisResponse(
        exercise=req.exercise,
        depth_limit_deg=depth_limit,
        min_primary_angle=min_primary,
        angle_series=angle_series,
        faults=faults,
        is_clean=len(faults) == 0,
    )
