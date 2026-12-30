import React, { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Apple,
  ArrowRight,
  Camera,
  CheckCircle2,
  Compass,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  RefreshCw,
  ShieldAlert,
  Sun,
} from "lucide-react";
import { api } from "./api";
import { FormLabView } from "./components/FormLabView";
import { MuscleAtlasView } from "./components/MuscleAtlasView";
import { NutritionView } from "./components/NutritionView";
import { RiskRecoveryView } from "./components/RiskRecoveryView";
import { VolumeTrendChart } from "./components/VolumeTrendChart";
import type { NutritionResponse, RiskAlert, RiskStatus, TabKey, WeeklyMuscleBias, WorkoutSession } from "./types";

const PLAIN_FAULT_LABELS: Record<string, string> = {
  squat_knee_valgus: "Knees caving in",
  squat_shallow_depth: "Shallow squat depth",
  squat_forward_lean: "Excessive forward lean",
  pushup_elbow_flare: "Elbows flaring out",
  pushup_hip_sag: "Hips sagging",
  pushup_partial_rom: "Partial push-up depth",
};

function toPlainFault(faultId: string): string {
  return PLAIN_FAULT_LABELS[faultId] ?? faultId.replace(/_/g, " ");
}

function toPlainAlert(alert: RiskAlert): { title: string; detail: string; action: string } {
  if (alert.type === "repeated_fault") {
    const match = alert.title.match(/\(([^)]+)\):\s*(.+)$/);
    const countText = match ? match[1] : "3+ sessions";
    const rawFault = match ? match[2].replace(/\s+/g, "_") : "";
    const plainName = PLAIN_FAULT_LABELS[rawFault] || (match ? match[2] : "Repeated form breakdown");
    return {
      title: `${plainName} (${countText})`,
      detail: "This movement fault has shown up in 3 or more recent sessions.",
      action: alert.action,
    };
  }
  if (alert.type === "push_pull_imbalance") {
    return {
      title: "Push and pull volume out of balance",
      detail: alert.detail,
      action: alert.action,
    };
  }
  return {
    title: alert.title,
    detail: alert.detail,
    action: alert.action,
  };
}

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Date unavailable";
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function App() {
  const [tab, setTab] = useState<TabKey>("overview");
  const [collapsed, setCollapsed] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    const saved = localStorage.getItem("myoscope-theme");
    return saved === "dark" ? "dark" : "light";
  });

  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [muscles, setMuscles] = useState<WeeklyMuscleBias | null>(null);
  const [risk, setRisk] = useState<RiskStatus | null>(null);
  const [nutrition, setNutrition] = useState<NutritionResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("myoscope-theme", theme);
  }, [theme]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [s, m, r, n] = await Promise.all([
        api.getSessions(),
        api.getWeeklyMuscles(),
        api.getRiskStatus(),
        api.getCurrentNutrition(),
      ]);
      setSessions(s);
      setMuscles(m);
      setRisk(r);
      setNutrition(n);
      setError(null);
    } catch {
      setError("Could not reach the MyoScope backend on port 8000. Make sure the API server is running.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const navItems: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: "overview", label: "Overview", icon: <Compass size={17} /> },
    { key: "form", label: "Form Lab", icon: <Camera size={17} /> },
    { key: "muscles", label: "Muscle Atlas", icon: <Activity size={17} /> },
    { key: "risk", label: "Risk & Recovery", icon: <ShieldAlert size={17} /> },
    { key: "nutrition", label: "Nutrition", icon: <Apple size={17} /> },
  ];

  const sortedAlerts = [...(risk?.alerts ?? [])].sort((a, b) => {
    if (a.severity === b.severity) return 0;
    return a.severity === "fault" ? -1 : 1;
  });

  const isFirstTimeUser = !loading && !error && sessions.length === 0;

  return (
    <div className="app-shell">
      {/* Collapsible Left Sidebar */}
      <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: collapsed ? "center" : "space-between",
              gap: 10,
              padding: collapsed ? "0 0 20px" : "0 4px 22px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
              <div
                title="MyoScope"
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  background: "var(--brand-primary)",
                  display: "grid",
                  placeItems: "center",
                  color: "#FFFFFF",
                  fontWeight: 700,
                  fontSize: 16,
                  flexShrink: 0,
                }}
              >
                M
              </div>
              {!collapsed && (
                <div style={{ minWidth: 0 }}>
                  <div className="font-display" style={{ fontSize: 18, fontWeight: 700, lineHeight: 1.15 }}>
                    MyoScope
                  </div>
                  <div className="eyebrow" style={{ fontSize: 10, whiteSpace: "nowrap" }}>
                    Biomechanics · Atlas
                  </div>
                </div>
              )}
            </div>

            {!collapsed && (
              <button
                type="button"
                onClick={() => setCollapsed(true)}
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
                style={{
                  background: "var(--bg-mist)",
                  border: "1px solid var(--border-hairline)",
                  color: "var(--text-primary)",
                  borderRadius: 8,
                  width: 30,
                  height: 30,
                  display: "grid",
                  placeItems: "center",
                  cursor: "pointer",
                  flexShrink: 0,
                }}
              >
                <PanelLeftClose size={15} />
              </button>
            )}
          </div>

          {collapsed && (
            <div style={{ display: "flex", justifyContent: "center", marginBottom: 14 }}>
              <button
                type="button"
                onClick={() => setCollapsed(false)}
                aria-label="Expand sidebar"
                title="Expand sidebar"
                style={{
                  background: "var(--bg-mist)",
                  border: "1px solid var(--border-hairline)",
                  color: "var(--text-primary)",
                  borderRadius: 8,
                  width: 34,
                  height: 30,
                  display: "grid",
                  placeItems: "center",
                  cursor: "pointer",
                }}
              >
                <PanelLeftOpen size={15} />
              </button>
            </div>
          )}

          <nav aria-label="Primary navigation" className="sidebar-nav">
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                title={item.label}
                aria-label={item.label}
                aria-current={tab === item.key ? "page" : undefined}
                className={`sidebar-item ${tab === item.key ? "active" : ""}`}
              >
                {item.icon}
                {!collapsed && <span>{item.label}</span>}
              </button>
            ))}
          </nav>
        </div>

        {/* Compact Dark Mode Toggle */}
        <div style={{ display: "flex", justifyContent: collapsed ? "center" : "flex-start", paddingTop: 12 }}>
          <button
            type="button"
            onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              border: "1px solid var(--border-hairline)",
              background: "var(--bg-mist)",
              color: "var(--text-primary)",
              display: "grid",
              placeItems: "center",
              cursor: "pointer",
            }}
          >
            {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
          </button>
        </div>
      </aside>

      <main className="main-content">
        <div style={{ maxWidth: 1080, margin: "0 auto" }}>
          {tab === "overview" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {/* 1. Header: Today + Start form check + Privacy note */}
              <header
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 16,
                }}
              >
                <div>
                  <h1 className="font-display" style={{ fontSize: 32, fontWeight: 700, margin: 0 }}>
                    Today
                  </h1>
                  <p style={{ margin: "4px 0 0", fontSize: 13, color: "var(--text-secondary)" }}>
                    Raw video never leaves your device.
                  </p>
                </div>

                <button type="button" className="btn-primary" onClick={() => setTab("form")}>
                  <Camera size={16} /> Start form check
                </button>
              </header>

              {/* Error State */}
              {error && (
                <div
                  role="alert"
                  className="lab-card"
                  style={{
                    padding: 18,
                    background: "var(--status-fault-bg)",
                    borderColor: "var(--status-fault-border)",
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10, color: "var(--status-fault)", fontWeight: 600 }}>
                    <AlertCircle size={18} />
                    <span>{error}</span>
                  </div>
                  <button type="button" className="btn-secondary" onClick={loadAll}>
                    <RefreshCw size={14} /> Retry
                  </button>
                </div>
              )}

              {/* Loading State */}
              {loading && (
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  <div className="skeleton-box" style={{ height: 140 }} />
                  <div className="grid-3-sym">
                    <div className="skeleton-box" style={{ height: 124 }} />
                    <div className="skeleton-box" style={{ height: 124 }} />
                    <div className="skeleton-box" style={{ height: 124 }} />
                  </div>
                </div>
              )}

              {/* First-time User Hero (shown ONLY when 0 workouts exist) */}
              {isFirstTimeUser && (
                <section className="lab-card" style={{ padding: 28 }}>
                  <h2 className="font-display" style={{ fontSize: 24, margin: "0 0 8px" }}>
                    Record a set and see where your form breaks down.
                  </h2>
                  <p style={{ color: "var(--text-secondary)", margin: "0 0 18px", maxWidth: 540, fontSize: 15 }}>
                    Check squat depth, knee alignment, and push-up form using your camera—then track muscle balance and
                    daily nutrition in one place.
                  </p>
                  <button type="button" className="btn-primary" onClick={() => setTab("form")}>
                    <Camera size={16} /> Start form check
                  </button>
                </section>
              )}

              {/* 2. Prominent Risk Card (All 3 alerts sorted by severity) */}
              {!loading && !error && (
                <section className="lab-card" style={{ padding: 22 }} aria-labelledby="risk-heading">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <ShieldAlert size={18} color={sortedAlerts.length ? "var(--status-fault)" : "var(--status-success)"} />
                      <h2 id="risk-heading" className="font-display" style={{ fontSize: 18, margin: 0 }}>
                        What needs attention today
                      </h2>
                    </div>
                    <span className="eyebrow">
                      {sortedAlerts.length} {sortedAlerts.length === 1 ? "alert" : "alerts"}
                    </span>
                  </div>

                  {sortedAlerts.length === 0 ? (
                    <div
                      style={{
                        background: "var(--status-success-bg)",
                        border: "1px solid var(--status-success-border)",
                        borderRadius: 12,
                        padding: 14,
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        color: "var(--status-success)",
                        fontWeight: 600,
                        fontSize: 14,
                      }}
                    >
                      <CheckCircle2 size={18} />
                      <span>No active form warnings or volume spikes. You are cleared to train as planned.</span>
                    </div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                      {sortedAlerts.map((alert, idx) => {
                        const isFault = alert.severity === "fault";
                        const plain = toPlainAlert(alert);
                        return (
                          <div
                            key={idx}
                            style={{
                              background: isFault ? "var(--status-fault-bg)" : "var(--status-warning-bg)",
                              border: `1px solid ${isFault ? "var(--status-fault-border)" : "var(--status-warning-border)"}`,
                              borderRadius: 12,
                              padding: "14px 16px",
                              display: "flex",
                              flexWrap: "wrap",
                              alignItems: "center",
                              justifyContent: "space-between",
                              gap: 12,
                            }}
                          >
                            <div style={{ flex: "1 1 320px" }}>
                              <div
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 6,
                                  fontWeight: 700,
                                  fontSize: 14,
                                  color: isFault ? "var(--status-fault)" : "var(--status-warning)",
                                }}
                              >
                                {isFault ? <AlertCircle size={15} /> : <AlertTriangle size={15} />}
                                <span>{isFault ? "Fault" : "Warning"} · {plain.title}</span>
                              </div>
                              <div style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 4 }}>
                                {plain.detail} <strong style={{ color: "var(--text-primary)" }}>Suggested action:</strong> {plain.action}
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => setTab(alert.type === "repeated_fault" ? "form" : "risk")}
                              style={{
                                background: "var(--bg-surface)",
                                color: "var(--brand-primary)",
                                border: "1px solid var(--border-hairline)",
                                borderRadius: 8,
                                padding: "8px 12px",
                                fontSize: 13,
                                fontWeight: 600,
                                cursor: "pointer",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 6,
                                minHeight: 38,
                              }}
                            >
                              Review <ArrowRight size={14} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              )}

              {/* 3. Three Summary Cards: Push/Pull, Calories, Weekly Training Volume */}
              {!loading && !error && (
                <section className="grid-3-sym" aria-label="Training and nutrition summary">
                  {/* Card 1: Push/Pull Balance */}
                  <div className="lab-card" style={{ padding: 20 }}>
                    <div className="eyebrow">Push / Pull Balance</div>
                    <div className="font-display tabular-nums" style={{ fontSize: 20, fontWeight: 700, margin: "8px 0 6px" }}>
                      {muscles ? `${muscles.push_sets} push sets, ${muscles.pull_sets} pull sets` : "—"}
                    </div>
                    <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                      Target: ~1:1 balance.{" "}
                      {muscles && muscles.push_sets > muscles.pull_sets * 1.5
                        ? "Add pulling sets (rows or pull-ups) next session."
                        : "Your upper-body push and pull load is balanced."}
                    </div>
                  </div>

                  {/* Card 2: Calories & Macros (Neutral Color) */}
                  <div className="lab-card" style={{ padding: 20 }}>
                    <div className="eyebrow">Calories &amp; Macros</div>
                    <div
                      className="font-display tabular-nums"
                      style={{ fontSize: 20, fontWeight: 700, margin: "8px 0 6px", color: "var(--text-primary)" }}
                    >
                      {nutrition?.target_calories ? `— / ${nutrition.target_calories} kcal` : "—"}
                    </div>
                    <div style={{ fontSize: 12, color: "var(--text-secondary)", marginBottom: 6 }}>
                      Intake not logged yet (target shown)
                    </div>
                    <div className="tabular-nums" style={{ fontSize: 13, color: "var(--text-primary)", fontWeight: 500 }}>
                      {nutrition?.macros
                        ? `Protein ${nutrition.macros.protein_g}g · Carbs ${nutrition.macros.carbs_g}g · Fat ${nutrition.macros.fat_g}g`
                        : "Set your nutrition goal in the Nutrition tab."}
                    </div>
                  </div>

                  {/* Card 3: Weekly Training Volume + Small Trend Chart */}
                  <div className="lab-card" style={{ padding: 20 }}>
                    <div className="eyebrow">Weekly Training Volume</div>
                    <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginTop: 8 }}>
                      <div className="font-display tabular-nums" style={{ fontSize: 20, fontWeight: 700 }}>
                        {risk ? `${risk.this_week_sets} sets` : "—"}
                      </div>
                      {risk && (
                        <span className="tabular-nums" style={{ fontSize: 12, color: "var(--text-secondary)", fontWeight: 600 }}>
                          {risk.volume_change_pct > 0 ? `+${risk.volume_change_pct}%` : `${risk.volume_change_pct}%`} vs last wk
                        </span>
                      )}
                    </div>
                    <VolumeTrendChart
                      sessions={sessions}
                      thisWeekSets={risk?.this_week_sets ?? 0}
                      prevWeekSets={risk?.prev_week_sets ?? 0}
                    />
                  </div>
                </section>
              )}

              {/* 4. Recent Workouts (Clickable rows) */}
              {!loading && !error && (
                <section className="lab-card" style={{ padding: 22 }} aria-labelledby="recent-workouts-heading">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                    <h2 id="recent-workouts-heading" className="font-display" style={{ fontSize: 18, margin: 0 }}>
                      Recent workouts
                    </h2>
                    <span className="eyebrow">Click a workout to review</span>
                  </div>

                  {sessions.length === 0 ? (
                    <div style={{ color: "var(--text-secondary)", fontSize: 14, padding: "12px 0" }}>
                      No workouts logged yet. Start a form check to log your first set.
                    </div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      {sessions.slice(0, 5).map((s) => {
                        const hasFault = s.faults.length > 0;
                        return (
                          <button
                            key={s.id}
                            type="button"
                            className="workout-row"
                            onClick={() => setTab("form")}
                          >
                            <span style={{ fontWeight: 600, textTransform: "capitalize" }}>
                              {s.exercise.replace(/_/g, " ")}
                            </span>
                            <span className="tabular-nums" style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                              {formatShortDate(s.created_at)}
                            </span>
                            <span className="tabular-nums" style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                              Weight: — (not logged)
                            </span>
                            <span className="tabular-nums" style={{ fontSize: 13, fontWeight: 600 }}>
                              {s.sets} × {s.reps}
                            </span>
                            <span
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 6,
                                fontSize: 13,
                                fontWeight: 600,
                                color: hasFault ? "var(--status-fault)" : "var(--status-success)",
                                justifySelf: "start",
                              }}
                            >
                              {hasFault ? <AlertTriangle size={14} /> : <CheckCircle2 size={14} />}
                              {hasFault ? toPlainFault(s.faults[0]) : "Clean form"}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>
              )}
            </div>
          )}

          {tab === "form" && <FormLabView onSessionSaved={loadAll} />}
          {tab === "muscles" && <MuscleAtlasView data={muscles} />}
          {tab === "risk" && <RiskRecoveryView risk={risk} />}
          {tab === "nutrition" && <NutritionView initial={nutrition} />}
        </div>
      </main>
    </div>
  );
}

export default App;
