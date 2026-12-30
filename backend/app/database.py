import os
import time
from collections import defaultdict
from contextlib import asynccontextmanager
from datetime import datetime, timedelta, timezone

try:
    import psycopg2
    from psycopg2.extras import RealDictCursor, RealDictRow
    PSYCOPG2_AVAILABLE = True
except ImportError:
    PSYCOPG2_AVAILABLE = False


def _sqlite_connection():
    import sqlite3
    conn = sqlite3.connect("myoscope.db", check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


def _pg_connection():
    if not PSYCOPG2_AVAILABLE:
        raise ImportError("psycopg2 is not installed. pip install psycopg2-binary for Neon PostgreSQL support.")
    conn = psycopg2.connect(os.getenv("DATABASE_URL", ""), cursor_factory=RealDictCursor)
    conn.autocommit = False
    return conn


def get_connection():
    if not os.getenv("DATABASE_URL") or not PSYCOPG2_AVAILABLE:
        return _sqlite_connection()
    return _pg_connection()


def get_connection_readonly():
    if not os.getenv("DATABASE_URL") or not PSYCOPG2_AVAILABLE:
        import sqlite3
        conn = sqlite3.connect("myoscope.db", check_same_thread=False)
        conn.row_factory = sqlite3.Row
        return conn
    conn = psycopg2.connect(os.getenv("DATABASE_URL", ""), cursor_factory=RealDictCursor)
    conn.autocommit = False
    return conn


def init_db() -> None:
    conn = get_connection()
    try:
        cur = conn.cursor()
        if os.getenv("DATABASE_URL"):
            # PostgreSQL
            cur.execute("""
                CREATE TABLE IF NOT EXISTS workout_sessions (
                    id SERIAL PRIMARY KEY,
                    exercise TEXT NOT NULL,
                    sets INTEGER NOT NULL,
                    reps INTEGER NOT NULL,
                    faults_json TEXT NOT NULL DEFAULT '[]',
                    created_at TIMESTAMPTZ NOT NULL
                )
            """)
            cur.execute("""
                CREATE TABLE IF NOT EXISTS pain_logs (
                    id SERIAL PRIMARY KEY,
                    area TEXT NOT NULL,
                    severity TEXT NOT NULL,
                    substitute TEXT,
                    notes TEXT,
                    created_at TIMESTAMPTZ NOT NULL
                )
            """)
            cur.execute("""
                CREATE TABLE IF NOT EXISTS nutrition_profiles (
                    id SERIAL PRIMARY KEY,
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
                    created_at TIMESTAMPTZ NOT NULL
                )
            """)
        else:
            # SQLite
            cur.execute("""
                CREATE TABLE IF NOT EXISTS workout_sessions (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    exercise TEXT NOT NULL,
                    sets INTEGER NOT NULL,
                    reps INTEGER NOT NULL,
                    faults_json TEXT NOT NULL DEFAULT '[]',
                    created_at TEXT NOT NULL
                )
            """)
            cur.execute("""
                CREATE TABLE IF NOT EXISTS pain_logs (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    area TEXT NOT NULL,
                    severity TEXT NOT NULL,
                    substitute TEXT,
                    notes TEXT,
                    created_at TEXT NOT NULL
                )
            """)
            cur.execute("""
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
            """)
        conn.commit()
    finally:
        conn.close()


def seed_demo_data_if_empty() -> None:
    conn = get_connection()
    try:
        with conn.cursor() as cur:
            count = cur.execute("SELECT COUNT(*) FROM workout_sessions").fetchone()[0]
        if count == 0:
            now = datetime.now(timezone.utc)
            seed_sessions = [
                ("squat", 3, 8, ["squat_knee_valgus"], now - timedelta(days=9)),
                ("pushup", 4, 12, [], now - timedelta(days=8)),
                ("bench_press", 4, 8, [], now - timedelta(days=7)),
                ("squat", 3, 8, ["squat_knee_valgus"], now - timedelta(days=5)),
                ("pushup", 5, 12, ["pushup_elbow_flare"], now - timedelta(days=3)),
                ("bench_press", 4, 10, [], now - timedelta(days=2)),
                ("squat", 4, 8, ["squat_knee_valgus"], now - timedelta(days=1)),
                ("pullup", 2, 8, [], now - timedelta(days=1)),
            ]
            for ex, sets, reps, faults, ts in seed_sessions:
                if os.getenv("DATABASE_URL"):
                    cur.execute(
                        "INSERT INTO workout_sessions (exercise, sets, reps, faults_json, created_at) VALUES (%s, %s, %s, %s, %s)",
                        (ex, sets, reps, json.dumps(faults), ts.isoformat()),
                    )
                else:
                    cur.execute(
                        "INSERT INTO workout_sessions (exercise, sets, reps, faults_json, created_at) VALUES (?, ?, ?, ?)",
                        (ex, sets, reps, json.dumps(faults), ts.isoformat()),
                    )
            if os.getenv("DATABASE_URL"):
                cur.execute(
                    """
                    INSERT INTO nutrition_profiles
                    (age, sex, height_cm, weight_kg, activity_level, goal, bmr, tdee, target_calories, protein_g, carbs_g, fat_g, created_at)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                    """,
                    (22, "male", 176.0, 74.0, "moderate", "recomp", 1715.0, 2658.0, 2558.0, 163, 286, 85, now.isoformat()),
                )
            else:
                cur.execute(
                    """
                    INSERT INTO nutrition_profiles
                    (age, sex, height_cm, weight_kg, activity_level, goal, bmr, tdee, target_calories, protein_g, carbs_g, fat_g, created_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (22, "male", 176.0, 74.0, "moderate", "recomp", 1715.0, 2658.0, 2558.0, 163, 286, 85, now.isoformat()),
                )
            conn.commit()
    finally:
        conn.close()


def execute_query(sql: str, params: tuple = None, fetch: bool = False):
    conn = get_connection()
    try:
        with conn.cursor() as cur:
            cur.execute(sql, params)
            if fetch:
                result = cur.fetchall()
            else:
                result = None
            conn.commit()
            return result
    finally:
        conn.close()


def execute_many(sql: str, param_list: list, fetch: bool = False):
    conn = get_connection()
    try:
        with conn.cursor() as cur:
            for params in param_list:
                cur.execute(sql, params)
            conn.commit()
            if fetch:
                result = cur.fetchall()
            else:
                result = None
            return result
    finally:
        conn.close()