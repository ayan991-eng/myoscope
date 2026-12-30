import type {
  FormAnalysisResponse,
  NutritionResponse,
  PainSubstituteResponse,
  RiskStatus,
  WeeklyMuscleBias,
  WorkoutSession,
} from "./types";

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    throw new Error(`API error (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  getSessions: () => request<WorkoutSession[]>("/api/sessions?limit=8"),
  getWeeklyMuscles: () => request<WeeklyMuscleBias>("/api/muscles/weekly"),
  getRiskStatus: () => request<RiskStatus>("/api/risk/status"),
  getCurrentNutrition: () => request<NutritionResponse>("/api/nutrition/current"),
  analyzeForm: (payload: unknown) =>
    request<FormAnalysisResponse>("/api/form/analyze", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  logPain: (payload: { area: string; severity: string; notes?: string }) =>
    request<PainSubstituteResponse>("/api/risk/pain", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  calculateNutrition: (payload: {
    age: number;
    sex: string;
    height_cm: number;
    weight_kg: number;
    activity_level: string;
    goal: string;
  }) =>
    request<NutritionResponse>("/api/nutrition/calculate", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};
