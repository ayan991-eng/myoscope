import { DrawingUtils, FilesetResolver, PoseLandmarker, type NormalizedLandmark } from "@mediapipe/tasks-vision";

export interface ExtractedRepFrame {
  frame_index: number;
  hip: { x: number; y: number };
  knee: { x: number; y: number };
  ankle: { x: number; y: number };
  shoulder: { x: number; y: number };
  elbow: { x: number; y: number };
  wrist: { x: number; y: number };
  valgus_deg: number;
  elbow_flare_deg: number;
}

let cachedLandmarker: PoseLandmarker | null = null;

export async function getPoseLandmarker(): Promise<PoseLandmarker> {
  if (cachedLandmarker) return cachedLandmarker;

  const vision = await FilesetResolver.forVisionTasks(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm"
  );

  const modelUrl =
    "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task";

  try {
    cachedLandmarker = await PoseLandmarker.createFromOptions(vision, {
      baseOptions: { modelAssetPath: modelUrl, delegate: "GPU" },
      runningMode: "VIDEO",
      numPoses: 1,
    });
  } catch {
    // Fallback to CPU delegate if WebGL/GPU delegate is unavailable
    cachedLandmarker = await PoseLandmarker.createFromOptions(vision, {
      baseOptions: { modelAssetPath: modelUrl, delegate: "CPU" },
      runningMode: "VIDEO",
      numPoses: 1,
    });
  }

  return cachedLandmarker;
}

export function drawPoseOverlay(
  canvas: HTMLCanvasElement,
  landmarks: NormalizedLandmark[],
  width: number,
  height: number
): void {
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, width, height);

  const drawingUtils = new DrawingUtils(ctx);
  drawingUtils.drawConnectors(landmarks, PoseLandmarker.POSE_CONNECTIONS, {
    color: "#2563EB",
    lineWidth: 2.5,
  });
  drawingUtils.drawLandmarks(landmarks, {
    color: "#FFFFFF",
    fillColor: "#2563EB",
    lineWidth: 1.5,
    radius: 4,
  });
}

function dist2D(a: NormalizedLandmark, b: NormalizedLandmark): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Extracts a RepFrame from MediaPipe's 33 landmarks, choosing the clearer side
 * (left vs right) and checking landmark visibility confidence.
 */
export function extractRepFrame(
  landmarks: NormalizedLandmark[],
  frameIndex: number
): { frame: ExtractedRepFrame; isAligned: boolean } {
  const leftScore =
    (landmarks[23]?.visibility ?? 0) + (landmarks[25]?.visibility ?? 0) + (landmarks[27]?.visibility ?? 0);
  const rightScore =
    (landmarks[24]?.visibility ?? 0) + (landmarks[26]?.visibility ?? 0) + (landmarks[28]?.visibility ?? 0);

  const useLeft = leftScore >= rightScore;
  const shoulder = landmarks[useLeft ? 11 : 12];
  const elbow = landmarks[useLeft ? 13 : 14];
  const wrist = landmarks[useLeft ? 15 : 16];
  const hip = landmarks[useLeft ? 23 : 24];
  const knee = landmarks[useLeft ? 25 : 26];
  const ankle = landmarks[useLeft ? 27 : 28];

  const minVis = Math.min(
    shoulder?.visibility ?? 0,
    hip?.visibility ?? 0,
    knee?.visibility ?? 0,
    ankle?.visibility ?? 0
  );
  const isAligned = minVis >= 0.45;

  // Estimate 2D knee valgus proxy (medial deviation of knee relative to hip-ankle line)
  const midX = (hip.x + ankle.x) / 2;
  const legLen = Math.max(0.05, dist2D(hip, ankle));
  const valgusDeg = Math.round((Math.abs(knee.x - midX) / legLen) * 45 * 10) / 10;

  // Estimate elbow flare angle relative to torso vector
  const vTorsoX = hip.x - shoulder.x;
  const vTorsoY = hip.y - shoulder.y;
  const vArmX = elbow.x - shoulder.x;
  const vArmY = elbow.y - shoulder.y;
  const magT = Math.hypot(vTorsoX, vTorsoY) || 1;
  const magA = Math.hypot(vArmX, vArmY) || 1;
  const cosFlare = Math.max(-1, Math.min(1, (vTorsoX * vArmX + vTorsoY * vArmY) / (magT * magA)));
  const elbowFlareDeg = Math.round((Math.acos(cosFlare) * 180) / Math.PI * 10) / 10;

  return {
    isAligned,
    frame: {
      frame_index: frameIndex,
      hip: { x: Number(hip.x.toFixed(4)), y: Number(hip.y.toFixed(4)) },
      knee: { x: Number(knee.x.toFixed(4)), y: Number(knee.y.toFixed(4)) },
      ankle: { x: Number(ankle.x.toFixed(4)), y: Number(ankle.y.toFixed(4)) },
      shoulder: { x: Number(shoulder.x.toFixed(4)), y: Number(shoulder.y.toFixed(4)) },
      elbow: { x: Number(elbow.x.toFixed(4)), y: Number(elbow.y.toFixed(4)) },
      wrist: { x: Number(wrist.x.toFixed(4)), y: Number(wrist.y.toFixed(4)) },
      valgus_deg: valgusDeg,
      elbow_flare_deg: elbowFlareDeg,
    },
  };
}
