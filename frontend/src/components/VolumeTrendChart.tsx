import React from "react";
import type { WorkoutSession } from "../types";

interface Props {
  sessions: WorkoutSession[];
  thisWeekSets: number;
  prevWeekSets: number;
}

export const VolumeTrendChart: React.FC<Props> = ({ sessions, thisWeekSets, prevWeekSets }) => {
  // Build real session-by-session set counts (oldest to newest, up to 6 points)
  const ordered = [...sessions].reverse().slice(-6);
  const values = ordered.length >= 2 ? ordered.map((s) => s.sets) : [prevWeekSets || 0, thisWeekSets || 0];
  const maxVal = Math.max(1, ...values);

  const w = 180;
  const h = 44;
  const pad = 6;

  const points = values.map((v, i) => {
    const x = pad + (values.length === 1 ? (w - pad * 2) / 2 : (i / (values.length - 1)) * (w - pad * 2));
    const y = h - pad - (v / maxVal) * (h - pad * 2);
    return { x, y, v };
  });

  const pathD = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      role="img"
      aria-label={`Training volume trend across ${values.length} recent sessions`}
      style={{ width: "100%", height: 44, display: "block", marginTop: 8 }}
    >
      <path d={pathD} fill="none" stroke="var(--brand-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {points.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="3" fill="var(--bg-surface)" stroke="var(--brand-primary)" strokeWidth="1.8" />
      ))}
    </svg>
  );
};
