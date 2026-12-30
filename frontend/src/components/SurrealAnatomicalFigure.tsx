import React from "react";
import type { MuscleScore } from "../types";

interface Props {
  muscles?: MuscleScore[];
  highlightJoint?: "knee" | "elbow" | "none";
}

export const SurrealAnatomicalFigure: React.FC<Props> = ({ muscles = [], highlightJoint = "knee" }) => {
  const intensityFor = (name: string) => {
    const found = muscles.find((m) => m.muscle === name);
    return found ? found.intensity : 0.15;
  };

  const quadAlpha = 0.15 + intensityFor("quads") * 0.65;
  const chestAlpha = 0.15 + intensityFor("chest") * 0.65;
  const latsAlpha = 0.15 + intensityFor("lats") * 0.65;
  const deltAlpha = 0.15 + intensityFor("front_delts") * 0.65;

  return (
    <svg
      viewBox="0 0 260 320"
      role="img"
      aria-label="Surrealist anatomical silhouette with biomechanical joint nodes"
      style={{ width: "100%", maxWidth: 260, height: "auto", display: "block", margin: "0 auto" }}
    >
      {/* Metaphysical Architectural Arch & Horizon */}
      <path
        d="M 30 290 L 30 130 A 100 100 0 0 1 230 130 L 230 290"
        fill="var(--bg-canvas)"
        stroke="var(--border-hairline)"
        strokeWidth="1.25"
      />
      <line x1="12" y1="290" x2="248" y2="290" stroke="var(--border-hairline)" strokeWidth="1.25" />
      <circle cx="130" cy="112" r="72" fill="none" stroke="var(--border-hairline)" strokeDasharray="3 5" strokeWidth="1" />

      {/* Plumb Line */}
      <line x1="130" y1="28" x2="130" y2="290" stroke="var(--brand-vermilion)" strokeOpacity="0.28" strokeDasharray="2 4" strokeWidth="1" />

      {/* Minimalist Anatomical Silhouette */}
      <circle cx="130" cy="64" r="14" fill="var(--bg-surface)" stroke="var(--text-primary)" strokeWidth="1.6" />
      {/* Torso / Chest / Lats */}
      <path
        d="M 102 92 L 158 92 L 148 164 L 112 164 Z"
        fill={`rgba(226, 88, 62, ${chestAlpha * 0.45})`}
        stroke="var(--text-primary)"
        strokeWidth="1.6"
      />
      {/* Lats / Waist Contour */}
      <path
        d="M 102 96 Q 94 128 112 162 M 158 96 Q 166 128 148 162"
        fill="none"
        stroke={`rgba(109, 98, 214, ${latsAlpha})`}
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Arms */}
      <path d="M 102 92 L 82 142 L 74 184" fill="none" stroke="var(--text-primary)" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M 158 92 L 178 142 L 186 184" fill="none" stroke="var(--text-primary)" strokeWidth="1.6" strokeLinecap="round" />

      {/* Legs / Quads */}
      <path
        d="M 116 164 L 108 224 L 104 286"
        fill="none"
        stroke="var(--text-primary)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M 144 164 L 152 224 L 156 286"
        fill="none"
        stroke="var(--text-primary)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <ellipse cx="112" cy="194" rx="7" ry="18" fill={`rgba(226, 88, 62, ${quadAlpha})`} />
      <ellipse cx="148" cy="194" rx="7" ry="18" fill={`rgba(226, 88, 62, ${quadAlpha})`} />

      {/* Orbital Joint Nodes */}
      <circle cx="102" cy="92" r="5" fill={`rgba(109, 98, 214, ${deltAlpha})`} stroke="var(--text-primary)" strokeWidth="1.3" />
      <circle cx="158" cy="92" r="5" fill={`rgba(109, 98, 214, ${deltAlpha})`} stroke="var(--text-primary)" strokeWidth="1.3" />

      {/* Highlighted Elbow or Knee */}
      <circle
        cx="82"
        cy="142"
        r={highlightJoint === "elbow" ? 7 : 4}
        fill={highlightJoint === "elbow" ? "var(--brand-vermilion)" : "var(--bg-surface)"}
        stroke="var(--text-primary)"
        strokeWidth="1.4"
      />
      <circle
        cx="152"
        cy="224"
        r={highlightJoint === "knee" ? 7 : 4.5}
        fill={highlightJoint === "knee" ? "var(--brand-vermilion)" : "var(--bg-surface)"}
        stroke="var(--text-primary)"
        strokeWidth="1.4"
      />
      {highlightJoint === "knee" && (
        <circle cx="152" cy="224" r="14" fill="none" stroke="#E2583E" strokeOpacity="0.4" strokeWidth="1.2" />
      )}
      {highlightJoint === "elbow" && (
        <circle cx="82" cy="142" r="14" fill="none" stroke="#E2583E" strokeOpacity="0.4" strokeWidth="1.2" />
      )}
    </svg>
  );
};
