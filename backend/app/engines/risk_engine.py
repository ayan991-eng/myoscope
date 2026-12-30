import json
from datetime import datetime, timedelta, timezone
from app.database import get_connection
from app.engines.form_engine import load_rules
from app.engines.muscle_engine import get_weekly_muscle_bias
from app.models import PainLogRequest


def evaluate_injury_risk() -> dict:
    conn = get_connection()
    now = datetime.now(timezone.utc)
    week_ago = (now - timedelta(days=7)).isoformat()
    two_weeks_ago = (now - timedelta(days=14)).isoformat()

    this_week = conn.execute(
        "SELECT exercise, sets, reps, faults_json, created_at FROM workout_sessions WHERE created_at >= ? ORDER BY created_at DESC",
        (week_ago,),
    ).fetchall()
    prev_week = conn.execute(
        "SELECT sets FROM workout_sessions WHERE created_at >= ? AND created_at < ?",
        (two_weeks_ago, week_ago),
    ).fetchall()
    recent_all = conn.execute(
        "SELECT exercise, faults_json, created_at FROM workout_sessions ORDER BY created_at DESC LIMIT 10"
    ).fetchall()
    conn.close()

    this_sets = sum(int(r["sets"]) for r in this_week)
    prev_sets = sum(int(r["sets"]) for r in prev_week)

    alerts = []
    # 1. Volume spike > 15%
    if prev_sets > 0:
        pct_change = round(((this_sets - prev_sets) / prev_sets) * 100, 1)
        if pct_change > 15:
            alerts.append(
                {
                    "type": "volume_spike",
                    "severity": "warning",
                    "title": f"Weekly volume spike (+{pct_change}%)",
                    "detail": f"Logged {this_sets} sets this week vs. {prev_sets} last week (>10–15% threshold).",
                    "action": "Cap additional working sets today or schedule a light deload.",
                }
            )
    else:
        pct_change = 0.0

    # 2. Push:Pull imbalance
    bias = get_weekly_muscle_bias()
    if bias["push_sets"] >= 6 and (bias["pull_sets"] == 0 or bias["push_pull_ratio"] >= 2.0):
        alerts.append(
            {
                "type": "push_pull_imbalance",
                "severity": "warning",
                "title": f"Push : Pull imbalance ({bias['push_sets']} : {bias['pull_sets']})",
                "detail": "Pressing volume far outweighs pulling, elevating anterior shoulder stress.",
                "action": "Add 3–4 sets of rows or pull-ups before your next pressing session.",
            }
        )

    # 3. Repeated fault in 3+ sessions
    fault_counts: dict[str, int] = {}
    for row in recent_all:
        for fid in json.loads(row["faults_json"]):
            fault_counts[fid] = fault_counts.get(fid, 0) + 1

    for fid, cnt in fault_counts.items():
        if cnt >= 3:
            alerts.append(
                {
                    "type": "repeated_fault",
                    "severity": "fault",
                    "title": f"Repeated fault detected ({cnt} sessions): {fid.replace('_', ' ')}",
                    "detail": "The same mechanical fault has appeared in 3+ recent sessions.",
                    "action": "Run a 5-minute corrective drill (e.g., banded monster walks / goblet pause) and reduce load 10%.",
                }
            )

    overall_status = "action_needed" if any(a["severity"] == "fault" for a in alerts) else ("elevated" if alerts else "low")

    return {
        "overall_status": overall_status,
        "this_week_sets": this_sets,
        "prev_week_sets": prev_sets,
        "volume_change_pct": pct_change,
        "push_pull_ratio": bias["push_pull_ratio"],
        "alerts": alerts,
    }


def log_pain_and_get_substitute(req: PainLogRequest) -> dict:
    rules = load_rules()
    if req.severity == "sharp":
        substitute = None
        guidance = "Sharp or acute pain detected. Stop the movement immediately and consult a qualified clinician—do not push through."
    else:
        sub_cfg = rules["pain_substitutes"][req.area]
        substitute = sub_cfg["substitute"]
        guidance = sub_cfg["rationale"]

    conn = get_connection()
    try:
        conn.execute(
            "INSERT INTO pain_logs (area, severity, substitute, notes, created_at) VALUES (?, ?, ?, ?, ?)",
            (req.area, req.severity, substitute, req.notes or "", datetime.now(timezone.utc).isoformat()),
        )
        conn.commit()
    finally:
        conn.close()

    return {
        "area": req.area,
        "severity": req.severity,
        "is_medical_stop": req.severity == "sharp",
        "substitute": substitute,
        "guidance": guidance,
    }
