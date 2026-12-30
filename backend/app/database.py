import json
import sqlite3
from datetime import datetime, timedelta, timezone
from pathlib import Path

DB_PATH = Path(__file__).resolve().parent.parent / "myoscope.db"


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    conn = get_connection()
    cur = conn.cursor()

    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS workout_sessions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            exercise TEXT NOT NULL,
            sets INTEGER NOT NULL,
            reps INTEGER NOT NULL,
            faults_json TEXT NOT NULL DEFAULT '[]',
            created_at TEXT NOT NULL
        )
        """
    )

    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS pain_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            area TEXT NOT NULL,
            severity TEXT NOT NULL,
            substitute TEXT,
            notes TEXT,
            created_at TEXT NOT NULL
        )
        """
    )

    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS nutrition_profiles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            age INTEGER NOT NULL,
            sex TEXT NOT NULL,
            height_cm REAL NOT NULL,
            weight_kg REAL NOT NULL,
            activity_level TEXT NOT NULL,
            goal TEXT NOT NULL,
            bmr REAL NOT NULL,
            tdee REAL NOT NULL,
            target_calories REAL NOT NULL,
            protein_g INTEGER NOT NULL,
            carbs_g INTEGER NOT NULL,
            fat_g INTEGER NOT NULL,
            created_at TEXT NOT NULL
        )
        """
    )

    # Seed realistic demo data if empty so the dashboard is immediately alive
    count = cur.execute("SELECT COUNT(*) FROM workout_sessions").fetchone()[0]
    if count == 0:
        now = datetime.now(timezone.utc)
        seed_sessions = [
            ("squat", 3, 8, ["squat_knee_valgus"], (now - timedelta(days=9)).isoformat()),
            ("pushup", 4, 12, [], (now - timedelta(days=8)).isoformat()),
            ("bench_press", 4, 8, [], (now - timedelta(days=7)).isoformat()),
            ("squat", 3, 8, ["squat_knee_valgus"], (now - timedelta(days=5)).isoformat()),
            ("pushup", 5, 12, ["pushup_elbow_flare"], (now - timedelta(days=3)).isoformat()),
            ("bench_press", 4, 10, [], (now - timedelta(days=2)).isoformat()),
            ("squat", 4, 8, ["squat_knee_valgus"], (now - timedelta(days=1)).isoformat()),
            ("pullup", 2, 8, [], (now - timedelta(days=1)).isoformat()),
        ]
        for ex, sets, reps, faults, ts in seed_sessions:
            cur.execute(
                "INSERT INTO workout_sessions (exercise, sets, reps, faults_json, created_at) VALUES (?, ?, ?, ?, ?)",
                (ex, sets, reps, json.dumps(faults), ts),
            )

        cur.execute(
            """
            INSERT INTO nutrition_profiles
            (age, sex, height_cm, weight_kg, activity_level, goal, bmr, tdee, target_calories, protein_g, carbs_g, fat_g, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (22, "male", 176.0, 74.0, "moderate", "recomp", 1715.0, 2658.0, 2558.0, 163, 286, 85, now.isoformat()),
        )

    conn.commit()
    conn.close()
