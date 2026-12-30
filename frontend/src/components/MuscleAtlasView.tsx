import React from "react";
import type { WeeklyMuscleBias } from "../types";
import { SurrealAnatomicalFigure } from "./SurrealAnatomicalFigure";

interface Props {
  data: WeeklyMuscleBias | null;
}

export const MuscleAtlasView: React.FC<Props> = ({ data }) => {
  if (!data) {
    return (
      <div className="lab-card" style={{ padding: 32, textAlign: "center", color: "var(--text-secondary)" }}>
        Loading weekly muscle-bias atlas...
      </div>
    );
  }

  const totalUpper = Math.max(1, data.push_sets + data.pull_sets);
  const pushPct = Math.round((data.push_sets / totalUpper) * 100);
  const pullPct = 100 - pushPct;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 20 }}>
      <section className="lab-card" style={{ padding: 24, textAlign: "center" }}>
        <div className="eyebrow">7-Day Anatomical Atlas</div>
        <h2 className="font-display" style={{ fontSize: 22, margin: "6px 0 18px" }}>
          Muscle-Bias Map
        </h2>
        <SurrealAnatomicalFigure muscles={data.muscles} highlightJoint="none" />
        <div style={{ marginTop: 18, padding: 14, background: "var(--bg-mist)", borderRadius: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
            <span>Push ({data.push_sets} sets)</span>
            <span className="tabular-nums">Ratio {data.push_pull_ratio}:1</span>
            <span>Pull ({data.pull_sets} sets)</span>
          </div>
          <div style={{ height: 10, borderRadius: 999, background: "var(--border-hairline)", overflow: "hidden", display: "flex" }}>
            <div style={{ width: `${pushPct}%`, background: "var(--brand-primary)" }} />
            <div style={{ width: `${pullPct}%`, background: "var(--brand-secondary)" }} />
          </div>
        </div>
      </section>

      <section className="lab-card" style={{ padding: 24 }}>
        <div className="eyebrow">Weighted Activation Volume</div>
        <h2 className="font-display" style={{ fontSize: 22, margin: "6px 0 18px" }}>
          What You Actually Trained
        </h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {data.muscles.map((m) => (
            <div key={m.muscle}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                <span style={{ textTransform: "capitalize", fontWeight: 600 }}>{m.muscle.replace("_", " ")}</span>
                <span className="tabular-nums" style={{ color: "var(--text-secondary)" }}>
                  {m.weighted_sets} weighted sets
                </span>
              </div>
              <div style={{ height: 8, background: "var(--bg-mist)", borderRadius: 999, overflow: "hidden" }}>
                <div
                  style={{
                    width: `${Math.max(4, m.intensity * 100)}%`,
                    height: "100%",
                    borderRadius: 999,
                    background: m.intensity > 0.65 ? "var(--brand-primary)" : "var(--brand-secondary)",
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        {data.undertrained.length > 0 && (
          <div style={{ marginTop: 22, background: "var(--brand-primary-soft)", borderRadius: 12, padding: 14 }}>
            <div className="eyebrow" style={{ color: "var(--brand-primary)" }}>Balance Guidance</div>
            <div style={{ fontSize: 14, marginTop: 4 }}>
              Undertrained this week:{" "}
              <strong style={{ textTransform: "capitalize" }}>
                {data.undertrained.map((u) => u.replace("_", " ")).join(", ")}
              </strong>
              . Add 2–3 pulling or posterior-chain sets to balance joint load.
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
