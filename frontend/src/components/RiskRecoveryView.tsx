import React, { useState } from "react";
import { AlertOctagon, HeartPulse, ShieldAlert, ShieldCheck } from "lucide-react";
import { api } from "../api";
import type { PainSubstituteResponse, RiskStatus } from "../types";

interface Props {
  risk: RiskStatus | null;
}

export const RiskRecoveryView: React.FC<Props> = ({ risk }) => {
  const [area, setArea] = useState("knee");
  const [severity, setSeverity] = useState("moderate");
  const [submitting, setSubmitting] = useState(false);
  const [painResult, setPainResult] = useState<PainSubstituteResponse | null>(null);

  const handleLogPain = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.logPain({ area, severity });
      setPainResult(res);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 24 }}>
      {/* Left: Risk Alerts */}
      <section className="lab-card" style={{ padding: 24 }}>
        <div className="eyebrow">Injury-Risk Engine</div>
        <h2 className="font-display" style={{ fontSize: 22, margin: "6px 0 16px" }}>
          Prevention &amp; Workload Checks
        </h2>

        {!risk ? (
          <div style={{ color: "var(--text-secondary)" }}>Loading risk diagnostics...</div>
        ) : (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 18 }}>
              <div style={{ background: "var(--bg-mist)", padding: 12, borderRadius: 12 }}>
                <div className="eyebrow">This Week</div>
                <div className="tabular-nums" style={{ fontSize: 20, fontWeight: 700 }}>{risk.this_week_sets} sets</div>
              </div>
              <div style={{ background: "var(--bg-mist)", padding: 12, borderRadius: 12 }}>
                <div className="eyebrow">Wk Change</div>
                <div className="tabular-nums" style={{ fontSize: 20, fontWeight: 700 }}>
                  {risk.volume_change_pct > 0 ? `+${risk.volume_change_pct}%` : `${risk.volume_change_pct}%`}
                </div>
              </div>
              <div style={{ background: "var(--bg-mist)", padding: 12, borderRadius: 12 }}>
                <div className="eyebrow">Push:Pull</div>
                <div className="tabular-nums" style={{ fontSize: 20, fontWeight: 700 }}>{risk.push_pull_ratio}:1</div>
              </div>
            </div>

            {risk.alerts.length === 0 ? (
              <div style={{ background: "var(--status-success-bg)", border: "1px solid var(--status-success-border)", borderRadius: 12, padding: 16, display: "flex", gap: 10, alignItems: "center" }}>
                <ShieldCheck color="var(--status-success)" size={20} />
                <span style={{ fontWeight: 600, color: "var(--status-success)" }}>All clear — no volume spikes or repeated faults.</span>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {risk.alerts.map((a, idx) => (
                  <div
                    key={idx}
                    style={{
                      background: a.severity === "fault" ? "var(--status-fault-bg)" : "var(--status-warning-bg)",
                      border: `1px solid ${a.severity === "fault" ? "var(--status-fault-border)" : "var(--status-warning-border)"}`,
                      borderLeft: `4px solid ${a.severity === "fault" ? "var(--status-fault)" : "var(--status-warning)"}`,
                      borderRadius: 12,
                      padding: 16,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 700, color: a.severity === "fault" ? "var(--status-fault)" : "var(--status-warning)" }}>
                      <ShieldAlert size={16} />
                      {a.title}
                    </div>
                    <div style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 4 }}>{a.detail}</div>
                    <div style={{ fontSize: 13, color: "var(--text-primary)", marginTop: 6 }}>
                      <strong>Action:</strong> {a.action}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </section>

      {/* Right: Pain Log -> Smart Substitute */}
      <section className="lab-card" style={{ padding: 24 }}>
        <div className="eyebrow">Pain → Smart Substitute</div>
        <h2 className="font-display" style={{ fontSize: 22, margin: "6px 0 12px" }}>
          Adaptive Session Swap
        </h2>
        <p style={{ fontSize: 14, color: "var(--text-secondary)", marginTop: 0 }}>
          Log joint or muscle soreness to receive a low-impact substitute—or an immediate stop notice for sharp pain.
        </p>

        <form onSubmit={handleLogPain} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label className="eyebrow" style={{ display: "block", marginBottom: 6 }}>Affected Area</label>
            <select
              value={area}
              onChange={(e) => setArea(e.target.value)}
              style={{ width: "100%", padding: "10px 12px", borderRadius: 10, border: "1px solid var(--border-hairline)", background: "var(--bg-surface)", fontSize: 14 }}
            >
              <option value="knee">Knee</option>
              <option value="lower_back">Lower Back</option>
              <option value="shoulder">Shoulder</option>
              <option value="elbow">Elbow</option>
            </select>
          </div>

          <div>
            <label className="eyebrow" style={{ display: "block", marginBottom: 6 }}>Pain Severity</label>
            <div style={{ display: "flex", gap: 8 }}>
              {(["mild", "moderate", "sharp"] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSeverity(lvl)}
                  className={`pill-nav ${severity === lvl ? "active" : ""}`}
                  style={{ border: "1px solid var(--border-hairline)", textTransform: "capitalize", flex: 1 }}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={submitting}>
            <HeartPulse size={16} />
            {submitting ? "Checking safe alternatives..." : "Get Smart Substitute"}
          </button>
        </form>

        {painResult && (
          <div
            style={{
              marginTop: 18,
              borderRadius: 12,
              padding: 16,
              background: painResult.is_medical_stop ? "var(--status-fault-bg)" : "var(--brand-primary-soft)",
              border: `1px solid ${painResult.is_medical_stop ? "var(--status-fault-border)" : "var(--border-hairline)"}`,
            }}
          >
            {painResult.is_medical_stop ? (
              <div style={{ display: "flex", gap: 10, alignItems: "flex-start", color: "var(--status-fault)" }}>
                <AlertOctagon size={20} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div style={{ fontWeight: 700 }}>Stop Training Notice</div>
                  <div style={{ fontSize: 14, marginTop: 4 }}>{painResult.guidance}</div>
                </div>
              </div>
            ) : (
              <div>
                <div className="eyebrow" style={{ color: "var(--brand-primary)" }}>Recommended Low-Impact Swap</div>
                <div style={{ fontWeight: 700, fontSize: 16, marginTop: 4 }}>{painResult.substitute}</div>
                <div style={{ fontSize: 14, color: "var(--text-secondary)", marginTop: 4 }}>{painResult.guidance}</div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
