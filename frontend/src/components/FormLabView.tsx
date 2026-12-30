import React, { useEffect, useRef, useState } from "react";
import { AlertTriangle, Camera, CheckCircle2, Play, RotateCcw, Square } from "lucide-react";
import { api } from "../api";
import type { FormAnalysisResponse } from "../types";
import { drawPoseOverlay, extractRepFrame, getPoseLandmarker, type ExtractedRepFrame } from "../utils/poseDetector";
import { AngleCurveChart } from "./AngleCurveChart";
import { SurrealAnatomicalFigure } from "./SurrealAnatomicalFigure";

interface Props {
  onSessionSaved: () => void;
}

const PRESET_CLIPS = {
  squat_valgus: {
    label: "Squat · Knees caving in (~12°)",
    exercise: "squat" as const,
    sets: 3,
    reps_per_set: 8,
    frames: [
      { frame_index: 1, hip: { x: 0.45, y: 0.3 }, knee: { x: 0.5, y: 0.6 }, ankle: { x: 0.5, y: 0.9 }, shoulder: { x: 0.46, y: 0.12 }, valgus_deg: 2 },
      { frame_index: 2, hip: { x: 0.4, y: 0.42 }, knee: { x: 0.52, y: 0.62 }, ankle: { x: 0.5, y: 0.9 }, shoulder: { x: 0.44, y: 0.2 }, valgus_deg: 6 },
      { frame_index: 3, hip: { x: 0.34, y: 0.56 }, knee: { x: 0.54, y: 0.65 }, ankle: { x: 0.5, y: 0.9 }, shoulder: { x: 0.42, y: 0.32 }, valgus_deg: 10 },
      { frame_index: 4, hip: { x: 0.3, y: 0.66 }, knee: { x: 0.56, y: 0.66 }, ankle: { x: 0.5, y: 0.9 }, shoulder: { x: 0.41, y: 0.42 }, valgus_deg: 12.4 },
      { frame_index: 5, hip: { x: 0.36, y: 0.52 }, knee: { x: 0.53, y: 0.64 }, ankle: { x: 0.5, y: 0.9 }, shoulder: { x: 0.43, y: 0.28 }, valgus_deg: 7 },
      { frame_index: 6, hip: { x: 0.45, y: 0.3 }, knee: { x: 0.5, y: 0.6 }, ankle: { x: 0.5, y: 0.9 }, shoulder: { x: 0.46, y: 0.12 }, valgus_deg: 2 },
    ],
  },
  squat_clean: {
    label: "Squat · Clean Depth",
    exercise: "squat" as const,
    sets: 3,
    reps_per_set: 8,
    frames: [
      { frame_index: 1, hip: { x: 0.46, y: 0.3 }, knee: { x: 0.5, y: 0.6 }, ankle: { x: 0.5, y: 0.9 }, shoulder: { x: 0.47, y: 0.12 }, valgus_deg: 2 },
      { frame_index: 2, hip: { x: 0.39, y: 0.45 }, knee: { x: 0.52, y: 0.62 }, ankle: { x: 0.5, y: 0.9 }, shoulder: { x: 0.45, y: 0.24 }, valgus_deg: 3 },
      { frame_index: 3, hip: { x: 0.31, y: 0.66 }, knee: { x: 0.55, y: 0.65 }, ankle: { x: 0.5, y: 0.9 }, shoulder: { x: 0.43, y: 0.4 }, valgus_deg: 4 },
      { frame_index: 4, hip: { x: 0.39, y: 0.45 }, knee: { x: 0.52, y: 0.62 }, ankle: { x: 0.5, y: 0.9 }, shoulder: { x: 0.45, y: 0.24 }, valgus_deg: 3 },
      { frame_index: 5, hip: { x: 0.46, y: 0.3 }, knee: { x: 0.5, y: 0.6 }, ankle: { x: 0.5, y: 0.9 }, shoulder: { x: 0.47, y: 0.12 }, valgus_deg: 2 },
    ],
  },
  pushup_flare: {
    label: "Push-up · Elbows flaring out",
    exercise: "pushup" as const,
    sets: 4,
    reps_per_set: 12,
    frames: [
      { frame_index: 1, hip: { x: 0.45, y: 0.6 }, knee: { x: 0.65, y: 0.72 }, ankle: { x: 0.85, y: 0.82 }, shoulder: { x: 0.26, y: 0.5 }, elbow: { x: 0.26, y: 0.66 }, wrist: { x: 0.26, y: 0.82 }, elbow_flare_deg: 50 },
      { frame_index: 2, hip: { x: 0.45, y: 0.7 }, knee: { x: 0.65, y: 0.78 }, ankle: { x: 0.85, y: 0.84 }, shoulder: { x: 0.26, y: 0.66 }, elbow: { x: 0.34, y: 0.66 }, wrist: { x: 0.26, y: 0.82 }, elbow_flare_deg: 76 },
      { frame_index: 3, hip: { x: 0.45, y: 0.6 }, knee: { x: 0.65, y: 0.72 }, ankle: { x: 0.85, y: 0.82 }, shoulder: { x: 0.26, y: 0.5 }, elbow: { x: 0.26, y: 0.66 }, wrist: { x: 0.26, y: 0.82 }, elbow_flare_deg: 52 },
    ],
  },
};

export const FormLabView: React.FC<Props> = ({ onSessionSaved }) => {
  const [selectedEx, setSelectedEx] = useState<"squat" | "pushup">("squat");
  const [loading, setLoading] = useState(false);
  const [modelLoading, setModelLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<FormAnalysisResponse | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [isAligned, setIsAligned] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [capturedCount, setCapturedCount] = useState(0);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const recordingRef = useRef(false);
  const framesRef = useRef<ExtractedRepFrame[]>([]);
  const lastSampleMsRef = useRef(0);

  const stopCamera = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const stream = videoRef.current?.srcObject as MediaStream | null;
    stream?.getTracks().forEach((t) => t.stop());
    if (videoRef.current) videoRef.current.srcObject = null;
    recordingRef.current = false;
    setIsRecording(false);
    setCameraActive(false);
    setIsAligned(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const startPoseLoop = async () => {
    setModelLoading(true);
    try {
      const landmarker = await getPoseLandmarker();
      setModelLoading(false);

      const tick = () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (!video || !canvas || video.readyState < 2) {
          rafRef.current = requestAnimationFrame(tick);
          return;
        }

        const nowMs = performance.now();
        const res = landmarker.detectForVideo(video, nowMs);
        if (res.landmarks && res.landmarks.length > 0) {
          const lm = res.landmarks[0];
          drawPoseOverlay(canvas, lm, video.videoWidth || 640, video.videoHeight || 480);

          const { frame, isAligned: aligned } = extractRepFrame(lm, framesRef.current.length + 1);
          setIsAligned(aligned);

          // Sample at ~10 fps while recording
          if (recordingRef.current && nowMs - lastSampleMsRef.current >= 100) {
            lastSampleMsRef.current = nowMs;
            framesRef.current.push(frame);
            setCapturedCount(framesRef.current.length);
          }
        } else {
          const ctx = canvas.getContext("2d");
          ctx?.clearRect(0, 0, canvas.width, canvas.height);
          setIsAligned(false);
        }

        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    } catch {
      setModelLoading(false);
      setError("Could not load on-device MediaPipe Pose model. Check your connection or use a sample clip below.");
    }
  };

  const toggleCamera = async () => {
    if (cameraActive) {
      stopCamera();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      setCameraActive(true);
      setError(null);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadeddata = () => {
            startPoseLoop();
          };
        }
      });
    } catch {
      setError("Camera access unavailable or denied. Use the sample clips below to test the biomechanics engine.");
    }
  };

  const startRecordingSet = () => {
    framesRef.current = [];
    setCapturedCount(0);
    lastSampleMsRef.current = 0;
    recordingRef.current = true;
    setIsRecording(true);
    setError(null);
  };

  const stopAndAnalyzeRecording = async () => {
    recordingRef.current = false;
    setIsRecording(false);

    if (framesRef.current.length < 3) {
      setError("Captured fewer than 3 pose frames. Keep your full body in frame for at least 1 second and try again.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await api.analyzeForm({
        exercise: selectedEx,
        sets: 3,
        reps_per_set: 8,
        frames: framesRef.current,
        save_to_log: true,
      });
      setResult(res);
      onSessionSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  const runPreset = async (key: keyof typeof PRESET_CLIPS) => {
    setLoading(true);
    setError(null);
    try {
      const preset = PRESET_CLIPS[key];
      setSelectedEx(preset.exercise);
      const res = await api.analyzeForm({ ...preset, save_to_log: true });
      setResult(res);
      onSessionSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 20 }}>
      {/* Left: Capture & Camera Guide */}
      <section className="lab-card" style={{ padding: 24 }}>
        <div className="eyebrow">Step 1 · On-Device MediaPipe Pose</div>
        <h2 className="font-display" style={{ fontSize: 22, margin: "6px 0 10px" }}>
          Side-on Pose Studio
        </h2>
        <p style={{ color: "var(--text-secondary)", fontSize: 14, marginTop: 0 }}>
          33 landmarks are extracted locally in your browser. Raw video never leaves your device.
        </p>

        <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          {(["squat", "pushup"] as const).map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => setSelectedEx(ex)}
              className={`pill-nav ${selectedEx === ex ? "active" : ""}`}
              style={{ textTransform: "capitalize" }}
            >
              {ex === "pushup" ? "Push-up" : "Squat"}
            </button>
          ))}
        </div>

        <div
          style={{
            background: "var(--bg-mist)",
            border: `2px dashed ${cameraActive ? (isAligned ? "var(--status-success)" : "var(--status-warning)") : "var(--border-hairline)"}`,
            borderRadius: 14,
            padding: 16,
            minHeight: 270,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {cameraActive ? (
            <div style={{ position: "relative", width: "100%", maxHeight: 270 }}>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{ width: "100%", borderRadius: 10, maxHeight: 250, objectFit: "cover", display: "block" }}
              />
              <canvas
                ref={canvasRef}
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  pointerEvents: "none",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: 8,
                  left: 8,
                  padding: "4px 10px",
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: 600,
                  background: "var(--bg-surface)",
                  color: modelLoading
                    ? "var(--text-secondary)"
                    : isAligned
                      ? "var(--status-success)"
                      : "var(--status-warning)",
                  border: "1px solid var(--border-hairline)",
                }}
              >
                {modelLoading
                  ? "Loading MediaPipe Pose..."
                  : isAligned
                    ? "Full body visible — ready"
                    : "Step back: show hip, knee & ankle"}
              </div>
            </div>
          ) : (
            <SurrealAnatomicalFigure highlightJoint={selectedEx === "squat" ? "knee" : "elbow"} />
          )}

          <div style={{ marginTop: 10, fontSize: 12, color: "var(--text-secondary)", textAlign: "center" }}>
            {selectedEx === "squat"
              ? "Guide: Place camera 2m away, 45°–90° side-on so hip, knee & ankle are visible."
              : "Guide: Place camera 1.5m away at floor height, 90° side-on."}
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 16 }}>
          <button type="button" className="btn-secondary" onClick={toggleCamera}>
            <Camera size={16} />
            {cameraActive ? "Stop Camera" : "Open Camera Guide"}
          </button>

          {cameraActive && !isRecording && (
            <button type="button" className="btn-primary" disabled={modelLoading || loading} onClick={startRecordingSet}>
              <Play size={16} /> Record Set
            </button>
          )}

          {cameraActive && isRecording && (
            <button
              type="button"
              className="btn-primary"
              style={{ background: "var(--status-fault)" }}
              onClick={stopAndAnalyzeRecording}
            >
              <Square size={15} /> Stop &amp; Analyze ({capturedCount} frames)
            </button>
          )}
        </div>

        <div style={{ marginTop: 16 }}>
          <div className="eyebrow" style={{ marginBottom: 8 }}>Sample Clips (No Camera Needed)</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <button type="button" className="btn-secondary" style={{ fontSize: 12, minHeight: 36, padding: "6px 12px" }} onClick={() => runPreset("squat_clean")}>
              Clean Squat
            </button>
            <button type="button" className="btn-secondary" style={{ fontSize: 12, minHeight: 36, padding: "6px 12px" }} onClick={() => runPreset("squat_valgus")}>
              Squat · Knees caving in
            </button>
            <button type="button" className="btn-secondary" style={{ fontSize: 12, minHeight: 36, padding: "6px 12px" }} onClick={() => runPreset("pushup_flare")}>
              Push-up · Elbows flaring out
            </button>
          </div>
        </div>
      </section>

      {/* Right: Angle Curve & Fault Cues */}
      <section className="lab-card" style={{ padding: 24 }}>
        <div className="eyebrow">Step 2 · Joint Angle &amp; Rules Engine</div>
        <h2 className="font-display" style={{ fontSize: 22, margin: "6px 0 12px" }}>
          Biomechanics Readout
        </h2>

        {error && (
          <div style={{ background: "var(--status-fault-bg)", border: "1px solid var(--status-fault-border)", padding: 14, borderRadius: 12, color: "var(--status-fault)", fontSize: 13, marginBottom: 16 }}>
            {error}
          </div>
        )}

        {!result && !loading && (
          <div style={{ background: "var(--bg-mist)", borderRadius: 14, padding: 24, textAlign: "center", color: "var(--text-secondary)" }}>
            Record a live set with MediaPipe Pose or pick a sample clip to inspect the joint-angle curve and plain-language coaching cues.
          </div>
        )}

        {result && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <span style={{ fontWeight: 600, textTransform: "capitalize" }}>{result.exercise} Analysis</span>
              <span className="tabular-nums" style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                Min Angle: <strong style={{ color: "var(--text-primary)" }}>{result.min_primary_angle}°</strong>
              </span>
            </div>

            <div style={{ background: "var(--bg-mist)", borderRadius: 14, padding: 14, marginBottom: 18 }}>
              <AngleCurveChart series={result.angle_series} depthLimit={result.depth_limit_deg} />
            </div>

            {result.is_clean ? (
              <div style={{ background: "var(--status-success-bg)", border: "1px solid var(--status-success-border)", borderRadius: 12, padding: 16, display: "flex", gap: 12, alignItems: "flex-start" }}>
                <CheckCircle2 color="var(--status-success)" size={20} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div style={{ fontWeight: 700, color: "var(--status-success)" }}>Clean Form · Safe Range</div>
                  <div style={{ fontSize: 14, color: "var(--text-primary)", marginTop: 4 }}>
                    All tracked joint angles stayed within safe biomechanical thresholds. Session saved to your log.
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {result.faults.map((f) => (
                  <div
                    key={f.id}
                    style={{
                      background: "var(--status-fault-bg)",
                      border: "1px solid var(--status-fault-border)",
                      borderLeft: "4px solid var(--status-fault)",
                      borderRadius: 12,
                      padding: 16,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 700, color: "var(--status-fault)" }}>
                        <AlertTriangle size={16} />
                        {f.fault_name}
                      </div>
                      <span className="tabular-nums" style={{ fontSize: 12, fontWeight: 600 }}>
                        {f.measured_value}°
                      </span>
                    </div>
                    <div style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 4 }}>
                      <strong>Risk:</strong> {f.risk}
                    </div>
                    <div style={{ fontSize: 14, color: "var(--text-primary)", marginTop: 6 }}>
                      <strong>Cue:</strong> “{f.cue}”
                    </div>
                  </div>
                ))}
              </div>
            )}

            <button type="button" className="btn-secondary" style={{ marginTop: 16 }} onClick={() => setResult(null)}>
              <RotateCcw size={15} /> Clear Readout
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
