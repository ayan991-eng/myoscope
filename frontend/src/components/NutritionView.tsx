import React, { useEffect, useState } from "react";
import { api } from "../api";
import type { NutritionResponse } from "../types";

interface Props {
  initial: NutritionResponse | null;
}

export const NutritionView: React.FC<Props> = ({ initial }) => {
  const [goal, setGoal] = useState(initial?.goal || "recomp");
  const [weightKg, setWeightKg] = useState(74);
  const [heightCm, setHeightCm] = useState(176);
  const [age, setAge] = useState(22);
  const [sex, setSex] = useState("male");
  const [activity, setActivity] = useState("moderate");
  const [data, setData] = useState<NutritionResponse | null>(initial);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initial && !data) setData(initial);
  }, [initial, data]);

  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.calculateNutrition({
        age,
        sex,
        height_cm: heightCm,
        weight_kg: weightKg,
        activity_level: activity,
        goal,
      });
      setData(res);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 24 }}>
      {/* Left: Profile & Goal Form */}
      <section className="lab-card" style={{ padding: 24 }}>
        <div className="eyebrow">Mifflin-St Jeor · Protein-First</div>
        <h2 className="font-display" style={{ fontSize: 22, margin: "6px 0 16px" }}>
          Goal Nutrition Engine
        </h2>

        <form onSubmit={handleCalculate} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div>
              <label className="eyebrow" style={{ display: "block", marginBottom: 4 }}>Weight (kg)</label>
              <input
                type="number"
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                style={{ width: "100%", padding: "9px 12px", borderRadius: 10, border: "1px solid var(--border-hairline)" }}
              />
            </div>
            <div>
              <label className="eyebrow" style={{ display: "block", marginBottom: 4 }}>Height (cm)</label>
              <input
                type="number"
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value))}
                style={{ width: "100%", padding: "9px 12px", borderRadius: 10, border: "1px solid var(--border-hairline)" }}
              />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div>
              <label className="eyebrow" style={{ display: "block", marginBottom: 4 }}>Age</label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                style={{ width: "100%", padding: "9px 12px", borderRadius: 10, border: "1px solid var(--border-hairline)" }}
              />
            </div>
            <div>
              <label className="eyebrow" style={{ display: "block", marginBottom: 4 }}>Sex</label>
              <select
                value={sex}
                onChange={(e) => setSex(e.target.value)}
                style={{ width: "100%", padding: "9px 12px", borderRadius: 10, border: "1px solid var(--border-hairline)", background: "#FFF" }}
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
          </div>

          <div>
            <label className="eyebrow" style={{ display: "block", marginBottom: 4 }}>Activity Level</label>
            <select
              value={activity}
              onChange={(e) => setActivity(e.target.value)}
              style={{ width: "100%", padding: "9px 12px", borderRadius: 10, border: "1px solid var(--border-hairline)", background: "#FFF" }}
            >
              <option value="sedentary">Sedentary (desk)</option>
              <option value="light">Light (1–2x/wk)</option>
              <option value="moderate">Moderate (3–4x/wk)</option>
              <option value="active">Active (5–6x/wk)</option>
              <option value="athlete">Athlete (daily)</option>
            </select>
          </div>

          <div>
            <label className="eyebrow" style={{ display: "block", marginBottom: 6 }}>Training Goal</label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {(["cut", "bulk", "recomp", "strength", "combat"] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGoal(g)}
                  className={`pill-nav ${goal === g ? "active" : ""}`}
                  style={{ border: "1px solid var(--border-hairline)", textTransform: "capitalize", fontSize: 13 }}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Calculating..." : "Update Macro Targets"}
          </button>
        </form>
      </section>

      {/* Right: Explainable Breakdown */}
      <section className="lab-card" style={{ padding: 24 }}>
        <div className="eyebrow">Explainable Formula Chain</div>
        <h2 className="font-display" style={{ fontSize: 22, margin: "6px 0 18px" }}>
          Daily Macro Blueprint
        </h2>

        {data ? (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 20 }}>
              <div style={{ background: "var(--bg-mist)", padding: 12, borderRadius: 12 }}>
                <div className="eyebrow">BMR</div>
                <div className="tabular-nums" style={{ fontSize: 18, fontWeight: 700 }}>{data.bmr}</div>
              </div>
              <div style={{ background: "var(--bg-mist)", padding: 12, borderRadius: 12 }}>
                <div className="eyebrow">TDEE</div>
                <div className="tabular-nums" style={{ fontSize: 18, fontWeight: 700 }}>{data.tdee}</div>
              </div>
              <div style={{ background: "var(--bg-mist)", padding: 12, borderRadius: 12, border: "1px solid var(--border-hairline)" }}>
                <div className="eyebrow">Target</div>
                <div className="tabular-nums" style={{ fontSize: 18, fontWeight: 700, color: "var(--text-primary)" }}>
                  {data.target_calories} kcal
                </div>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 18 }}>
              <div style={{ border: "1px solid var(--border-hairline)", borderRadius: 12, padding: 14, borderTop: "3px solid var(--brand-primary)" }}>
                <div className="eyebrow">Protein (1st)</div>
                <div className="tabular-nums" style={{ fontSize: 22, fontWeight: 700, marginTop: 4 }}>{data.macros.protein_g}g</div>
              </div>
              <div style={{ border: "1px solid var(--border-hairline)", borderRadius: 12, padding: 14, borderTop: "3px solid var(--brand-secondary)" }}>
                <div className="eyebrow">Carbs</div>
                <div className="tabular-nums" style={{ fontSize: 22, fontWeight: 700, marginTop: 4 }}>{data.macros.carbs_g}g</div>
              </div>
              <div style={{ border: "1px solid var(--border-hairline)", borderRadius: 12, padding: 14, borderTop: "3px solid var(--text-secondary)" }}>
                <div className="eyebrow">Fat</div>
                <div className="tabular-nums" style={{ fontSize: 22, fontWeight: 700, marginTop: 4 }}>{data.macros.fat_g}g</div>
              </div>
            </div>

            {data.rationale && (
              <div style={{ background: "var(--bg-mist)", borderRadius: 12, padding: 14, fontSize: 14, color: "var(--text-secondary)" }}>
                <strong style={{ color: "var(--text-primary)" }}>Goal Rationale:</strong> {data.rationale}
              </div>
            )}

            {data.combat_notice && (
              <div style={{ marginTop: 12, background: "var(--status-warning-bg)", border: "1px solid var(--status-warning-border)", borderRadius: 12, padding: 12, fontSize: 13, color: "var(--status-warning)" }}>
                Competition weight cuts for combat sports should always be supervised by a qualified coach.
              </div>
            )}
          </>
        ) : (
          <div style={{ color: "var(--text-secondary)" }}>Loading nutrition profile...</div>
        )}
      </section>
    </div>
  );
};
