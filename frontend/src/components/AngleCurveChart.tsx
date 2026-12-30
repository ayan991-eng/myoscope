import React from "react";
import type { AnglePoint } from "../types";

interface Props {
  series: AnglePoint[];
  depthLimit: number;
}

export const AngleCurveChart: React.FC<Props> = ({ series, depthLimit }) => {
  if (!series.length) return null;

  const width = 560;
  const height = 220;
  const padL = 44;
  const padR = 20;
  const padT = 20;
  const padB = 34;

  const minY = 50;
  const maxY = 185;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const xFor = (idx: number) =>
    padL + (series.length === 1 ? plotW / 2 : (idx / (series.length - 1)) * plotW);
  const yFor = (deg: number) => padT + ((maxY - Math.max(minY, Math.min(maxY, deg))) / (maxY - minY)) * plotH;

  const pathD = series
    .map((pt, idx) => `${idx === 0 ? "M" : "L"} ${xFor(idx).toFixed(1)} ${yFor(pt.angle_deg).toFixed(1)}`)
    .join(" ");

  const limitY = yFor(depthLimit);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`Joint angle curve across ${series.length} frames with ${depthLimit} degree depth limit`}
      style={{ width: "100%", height: "auto", display: "block" }}
    >
      {/* Horizontal gridlines */}
      {[60, 90, 120, 150, 180].map((tick) => {
        const y = yFor(tick);
        return (
          <g key={tick}>
            <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="var(--border-hairline)" strokeWidth="1" />
            <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="11" fill="var(--text-secondary)" className="tabular-nums">
              {tick}°
            </text>
          </g>
        );
      })}

      {/* Depth limit horizon */}
      <line
        x1={padL}
        y1={limitY}
        x2={width - padR}
        y2={limitY}
        stroke="var(--brand-secondary)"
        strokeWidth="1.5"
        strokeDasharray="5 4"
      />
      <text x={width - padR} y={limitY - 6} textAnchor="end" fontSize="11" fill="var(--brand-secondary)" fontWeight="600">
        Depth target ({depthLimit}°)
      </text>

      {/* Angle curve */}
      <path d={pathD} fill="none" stroke="var(--brand-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

      {/* Data nodes */}
      {series.map((pt, idx) => (
        <g key={pt.frame}>
          <circle cx={xFor(idx)} cy={yFor(pt.angle_deg)} r="4" fill="var(--bg-surface)" stroke="var(--brand-primary)" strokeWidth="2" />
          <text
            x={xFor(idx)}
            y={height - 10}
            textAnchor="middle"
            fontSize="10"
            fill="var(--text-secondary)"
            className="tabular-nums"
          >
            F{pt.frame}
          </text>
        </g>
      ))}
    </svg>
  );
};
