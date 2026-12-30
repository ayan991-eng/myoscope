from typing import Literal, Optional
from pydantic import BaseModel, Field


class Point2D(BaseModel):
    x: float = Field(..., ge=-1.0, le=2.0)
    y: float = Field(..., ge=-1.0, le=2.0)


class RepFrame(BaseModel):
    frame_index: int = Field(..., ge=0, le=10000)
    hip: Point2D
    knee: Point2D
    ankle: Point2D
    shoulder: Optional[Point2D] = None
    elbow: Optional[Point2D] = None
    wrist: Optional[Point2D] = None
    valgus_deg: float = Field(default=0.0, ge=0.0, le=90.0)
    elbow_flare_deg: float = Field(default=45.0, ge=0.0, le=180.0)


class FormAnalysisRequest(BaseModel):
    exercise: Literal["squat", "pushup"]
    frames: list[RepFrame] = Field(..., min_length=3, max_length=600)
    sets: int = Field(default=3, ge=1, le=20)
    reps_per_set: int = Field(default=8, ge=1, le=50)
    save_to_log: bool = True


class FaultResult(BaseModel):
    id: str
    fault_name: str
    severity: Literal["warning", "fault"]
    risk: str
    cue: str
    measured_value: float


class FormAnalysisResponse(BaseModel):
    exercise: str
    depth_limit_deg: float
    min_primary_angle: float
    angle_series: list[dict]
    faults: list[FaultResult]
    is_clean: bool
    saved_session_id: Optional[int] = None


class WorkoutLogCreate(BaseModel):
    exercise: Literal["squat", "pushup", "bench_press", "overhead_press", "pullup", "row", "deadlift"]
    sets: int = Field(..., ge=1, le=30)
    reps: int = Field(..., ge=1, le=100)
    faults: list[str] = Field(default_factory=list, max_length=10)
    week_offset: int = Field(default=0, ge=-12, le=0)


class PainLogRequest(BaseModel):
    area: Literal["knee", "lower_back", "shoulder", "elbow"]
    severity: Literal["mild", "moderate", "sharp"]
    notes: Optional[str] = Field(default="", max_length=500)


class NutritionRequest(BaseModel):
    age: int = Field(..., ge=14, le=90)
    sex: Literal["male", "female"]
    height_cm: float = Field(..., ge=120, le=230)
    weight_kg: float = Field(..., ge=35, le=220)
    activity_level: Literal["sedentary", "light", "moderate", "active", "athlete"]
    goal: Literal["cut", "bulk", "recomp", "strength", "combat"]
