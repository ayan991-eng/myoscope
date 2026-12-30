export type TabKey = "overview" | "form" | "muscles" | "risk" | "nutrition";

export interface FaultResult {
  id: string;
  fault_name: string;
  severity: "warning" | "fault";
  risk: string;
  cue: string;
  measured_value: number;
}

export interface AnglePoint {
  frame: number;
  angle_deg: number;
  depth_limit_deg: number;
}

export interface FormAnalysisResponse {
  exercise: string;
  depth_limit_deg: number;
  min_primary_angle: number;
  angle_series: AnglePoint[];
  faults: FaultResult[];
  is_clean: boolean;
  saved_session_id?: number | null;
}

export interface MuscleScore {
  muscle: string;
  weighted_sets: number;
  intensity: number;
}

export interface WeeklyMuscleBias {
  window_days: number;
  push_sets: number;
  pull_sets: number;
  leg_sets: number;
  push_pull_ratio: number;
  muscles: MuscleScore[];
  undertrained: string[];
}

export interface RiskAlert {
  type: string;
  severity: "warning" | "fault";
  title: string;
  detail: string;
  action: string;
}

export interface RiskStatus {
  overall_status: "low" | "elevated" | "action_needed";
  this_week_sets: number;
  prev_week_sets: number;
  volume_change_pct: number;
  push_pull_ratio: number;
  alerts: RiskAlert[];
}

export interface PainSubstituteResponse {
  area: string;
  severity: string;
  is_medical_stop: boolean;
  substitute: string | null;
  guidance: string;
}

export interface NutritionResponse {
  goal: string;
  bmr: number;
  tdee: number;
  goal_delta?: number;
  target_calories: number;
  macros: {
    protein_g: number;
    carbs_g: number;
    fat_g: number;
  };
  rationale?: string;
  combat_notice?: boolean;
}

export interface WorkoutSession {
  id: number;
  exercise: string;
  sets: number;
  reps: number;
  faults: string[];
  created_at: string;
}
