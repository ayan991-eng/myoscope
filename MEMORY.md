# MyoScope — Project Memory Log

## Step 1: Project Initialization & PM Discovery
- **Date:** 2026-12-30
- **Action:**
  - Inspected workspace `c:\program and projects\myoscope` (initially empty).
  - Reviewed the **MyoScope** pitch deck (Dronathon 2026 · Fitness & Sports, Team MUDRA TECH).
  - Captured core architecture & product pillars: Form Analysis (MediaPipe 33 landmarks + JSON rules engine), Muscle-Bias Map (weekly heatmap), Injury-Risk Engine (volume spikes, push:pull ratio, repeated faults, pain substitutes), Goal Nutrition (Mifflin-St Jeor BMR → TDEE → goal-adjusted protein-first macros).
  - Prepared 5 Senior PM discovery questions covering users, MVP scope, capture UX, technical/timeline constraints, and privacy/safety guardrails before drafting the full PRD.
- **Status:** Completed Step 1; user confirmed proceeding with defaults.

## Step 2: Full Product Requirements Document (PRD)
- **Date:** 2026-12-30
- **Action:**
  - Created [PRD.md](file:///c:/program%20and%20projects/myoscope/PRD.md) covering:
    1. Locked MVP assumptions (solo gym-goer/calisthenics beachhead, Squat & Push-up full pose analysis + 1 checklist module, post-set side-on clip UX, on-device raw video privacy).
    2. Problem statement (form faults → injuries, blind volume/imbalances, generic nutrition).
    3. Target user personas (Primary: Solo lifter; Secondary: Academies/Coaches).
    4. User stories (`US-1` through `US-8`) with MVP vs. later prioritization.
    5. Core features breakdown (MVP Phase 1 vs. Phases 2–4).
    6. Success metrics (activation, completion, fault correction, retention, FPS/latency, angle accuracy).
    7. Edge cases & mitigations (occlusion, 2D depth limits, partial reps, baseline cold-start, acute pain guardrail, extreme nutrition inputs, offline gyms).
    8. Explicit Out-of-Scope items for MVP.
- **Status:** PRD complete and saved to `PRD.md`.

## Step 3: Product Design Brief
- **Date:** 2026-12-30
- **Action:**
  - Created [DESIGN_BRIEF.md](file:///c:/program%20and%20projects/myoscope/DESIGN_BRIEF.md) derived from [PRD.md](file:///c:/program%20and%20projects/myoscope/PRD.md) and aligned with the pitch deck's visual identity.
  - Defined:
    1. **4 Core User Flows:** Onboarding & Goal Setup, Guided Form Check (Capture → Analysis), Injury-Risk & Pain Substitute Loop, Weekly Muscle-Bias & Nutrition Check-In.
    2. **10-Screen MVP Inventory (`S1`–`S10`)** and structural layouts for each screen.
    3. **Component List:** Core UI primitives + domain components (`CameraAlignmentOverlay`, `AngleCurveChart`, `FaultCueCard`, `MuscleHeatmapSVG`, `MacroDonutChart`, etc.).
    4. **Design Tokens:** Brand colors (`#0F1E36` Navy, `#F24C2B` Coral, `#FFFFFF` Canvas, `#F4F6F9` Surface), typography scale with tabular numerals, 4px spacing grid, radii, and elevation.
    5. **UI States Matrix:** Empty, Loading, Error, and Success states across key flows.
    6. **Accessibility Notes:** WCAG AA contrast, colorblind-safe iconography, ≥48dp gym-floor touch targets, screen-reader summaries, and reduced-motion support.
- **Status:** Design Brief complete and saved to `DESIGN_BRIEF.md`.

## Step 4: Pivot to Light-Mode Professional Surrealist Website
- **Date:** 2026-12-30
- **Action:**
  - Updated [DESIGN_BRIEF.md](file:///c:/program%20and%20projects/myoscope/DESIGN_BRIEF.md) per user direction to target a **responsive web application** using a **professional, light-colored surrealist visual language**.
  - Defined light mineral/alabaster palette (`#FAF9F6` canvas, `#FFFFFF` porcelain cards, `#F1F4F8` mist, `#141B29` deep ink, `#E2583E` vermilion, `#6D62D6` iris), editorial serif + geometric sans + tabular mono typography, and metaphysical/biomechanical motifs (architectural arches, plumb lines, orbital joint nodes, diffused ambient shadows).
- **Status:** Design Brief updated for web + light surrealist aesthetic.

## Step 5: Full-Stack Implementation & Verification (FastAPI + Light Surrealist Web)
- **Date:** 2026-12-30
- **Action:**
  - **Backend (`backend/`):**
    - Created FastAPI app ([main.py](file:///c:/program%20and%20projects/myoscope/backend/app/main.py)), SQLite persistence with seeded demo data ([database.py](file:///c:/program%20and%20projects/myoscope/backend/app/database.py)), Pydantic schemas ([models.py](file:///c:/program%20and%20projects/myoscope/backend/app/models.py)), and deterministic rules ([form_rules.json](file:///c:/program%20and%20projects/myoscope/backend/app/rules/form_rules.json)).
    - Implemented all 4 engines: [form_engine.py](file:///c:/program%20and%20projects/myoscope/backend/app/engines/form_engine.py), [muscle_engine.py](file:///c:/program%20and%20projects/myoscope/backend/app/engines/muscle_engine.py), [risk_engine.py](file:///c:/program%20and%20projects/myoscope/backend/app/engines/risk_engine.py), and [nutrition_engine.py](file:///c:/program%20and%20projects/myoscope/backend/app/engines/nutrition_engine.py).
    - Verified with `pytest`: 4/4 tests passing in [test_engines.py](file:///c:/program%20and%20projects/myoscope/backend/tests/test_engines.py).
  - **Frontend (`frontend/`):**
    - Built React + TypeScript + Vite web app styled with light-mode professional surrealism tokens ([index.css](file:///c:/program%20and%20projects/myoscope/frontend/src/index.css), [App.tsx](file:///c:/program%20and%20projects/myoscope/frontend/src/App.tsx)).
    - Implemented [SurrealAnatomicalFigure.tsx](file:///c:/program%20and%20projects/myoscope/frontend/src/components/SurrealAnatomicalFigure.tsx), [AngleCurveChart.tsx](file:///c:/program%20and%20projects/myoscope/frontend/src/components/AngleCurveChart.tsx), [FormLabView.tsx](file:///c:/program%20and%20projects/myoscope/frontend/src/components/FormLabView.tsx), [MuscleAtlasView.tsx](file:///c:/program%20and%20projects/myoscope/frontend/src/components/MuscleAtlasView.tsx), [RiskRecoveryView.tsx](file:///c:/program%20and%20projects/myoscope/frontend/src/components/RiskRecoveryView.tsx), and [NutritionView.tsx](file:///c:/program%20and%20projects/myoscope/frontend/src/components/NutritionView.tsx).
    - Verified production build (`tsc -b && vite build`): succeeded cleanly.
- **Status:** Backend & Frontend MVP built and verified.

## Step 6: Local Development Servers Started
- **Date:** 2026-12-30
- **Action:**
  - Started FastAPI backend server on `http://127.0.0.1:8000` (`uvicorn app.main:app`).
  - Started Vite frontend dev server on `http://localhost:5173` (`npm run dev`, proxying `/api` to port 8000).
- **Status:** Both servers running for live browser preview.

## Step 7: UI Layout Polish (Sidebar & Symmetric Grids)
- **Date:** 2026-12-30
- **Action:**
  - Converted top navigation in [App.tsx](file:///c:/program%20and%20projects/myoscope/frontend/src/App.tsx) and [index.css](file:///c:/program%20and%20projects/myoscope/frontend/src/index.css) into a sticky left **side menu bar** (`.sidebar`) with an on-device privacy footer.
  - Updated the 3-card intelligence snapshot to a fixed symmetric 3-column grid (`.grid-3-sym`) without adding any fake data.
  - Updated the 4-item Recent Shared-Model Sessions section to a symmetric 2×2 grid (`.grid-2-sym`).
- **Status:** Updated and hot-reloaded on Vite (`http://localhost:5173/`).

## Step 8: Collapsible Sidebar & Dark Mode Support
- **Date:** 2026-12-30
- **Action:**
  - Made the left sidebar (`aside.sidebar`) collapsible (`248px` ↔ `78px` icon rail) with a toggle button in [App.tsx](file:///c:/program%20and%20projects/myoscope/frontend/src/App.tsx) and [index.css](file:///c:/program%20and%20projects/myoscope/frontend/src/index.css).
  - Added a persisted Light/Dark mode toggle (`data-theme="dark"`) with nocturnal surrealist palette tokens (`#0B111C` canvas, `#121A28` surface, `#1A2436` mist, `#EDF2F7` ink, `#F26449` vermilion, `#8B82F6` iris).
  - Updated [SurrealAnatomicalFigure.tsx](file:///c:/program%20and%20projects/myoscope/frontend/src/components/SurrealAnatomicalFigure.tsx) and [AngleCurveChart.tsx](file:///c:/program%20and%20projects/myoscope/frontend/src/components/AngleCurveChart.tsx) to use CSS theme variables so charts and SVGs adapt cleanly in both modes.
- **Status:** Collapsible sidebar & dark mode implemented and hot-reloaded.

## Step 9: Overview Redesign Plan (Pre-Code Approval)
- **Date:** 2026-12-30
- **Action:**
  - Prepared a structured UI/UX redesign plan for the **Overview** page, **Sidebar**, and **Biomechanics Visual System** (Kinetic Lab palette, Space Grotesk + Inter typography, plain-language copy, reserved warning color, neutral calories, 4-tier Today layout, and explicit data-gap placeholders).
- **Status:** Awaiting user approval before modifying code.

## Step 10: Overview & Kinetic Lab Visual System Redesign
- **Date:** 2026-12-30
- **Action:**
  - Replaced cream/serif/terracotta with the **Kinetic Lab** biomechanics palette (`#F8FAFC` / `#090D16` canvas, `#2563EB` / `#3B82F6` Cobalt primary, reserved `#DC2626` / `#B45309` warning & fault colors, neutral calories) and **Space Grotesk + Inter** (`tabular-nums`) in [index.html](file:///c:/program%20and%20projects/myoscope/frontend/index.html) and [index.css](file:///c:/program%20and%20projects/myoscope/frontend/src/index.css).
  - Redesigned Overview in [App.tsx](file:///c:/program%20and%20projects/myoscope/frontend/src/App.tsx): `"Today"` header + `"Start form check"` + privacy note; severity-sorted Risk card with plain-language cues (`"Knees caving in"`, `"Elbows flaring out"`) + `"Review"` links; 3 symmetric summary cards (Push/Pull balance, Neutral Calories & spelled-out macros with explicit intake placeholder, Weekly Training Volume with [VolumeTrendChart.tsx](file:///c:/program%20and%20projects/myoscope/frontend/src/components/VolumeTrendChart.tsx)); clickable `"Recent workouts"` rows with explicit weight placeholder; first-time-only hero; loading skeletons and error retry state.
  - Updated sidebar: `"Biomechanics · Atlas"` with `white-space: nowrap`, `[M]` logo kept when collapsed, tooltips on all items, and compact `36×36px` dark mode toggle.
  - Aligned [FormLabView.tsx](file:///c:/program%20and%20projects/myoscope/frontend/src/components/FormLabView.tsx), [MuscleAtlasView.tsx](file:///c:/program%20and%20projects/myoscope/frontend/src/components/MuscleAtlasView.tsx), [RiskRecoveryView.tsx](file:///c:/program%20and%20projects/myoscope/frontend/src/components/RiskRecoveryView.tsx), [NutritionView.tsx](file:///c:/program%20and%20projects/myoscope/frontend/src/components/NutritionView.tsx), and [AngleCurveChart.tsx](file:///c:/program%20and%20projects/myoscope/frontend/src/components/AngleCurveChart.tsx) with the Kinetic Lab tokens.
- **Status:** Redesigned and hot-reloaded on `http://localhost:5173/`.

## Step 11: Client-Side MediaPipe Pose Landmark Detection Wired
- **Date:** 2026-12-30
- **Action:**
  - Installed `@mediapipe/tasks-vision` in `frontend/`.
  - Created [poseDetector.ts](file:///c:/program%20and%20projects/myoscope/frontend/src/utils/poseDetector.ts) with lazy `PoseLandmarker` initialization (GPU with CPU fallback), 33-landmark canvas skeleton overlay (`drawPoseOverlay`), and `extractRepFrame` mapping hip/knee/ankle/shoulder/elbow/wrist + 2D valgus & elbow-flare proxies + landmark visibility check.
  - Wired live camera `requestAnimationFrame` pose detection, alignment status badge, and `Record Set` → `Stop & Analyze` frame capture into [FormLabView.tsx](file:///c:/program%20and%20projects/myoscope/frontend/src/components/FormLabView.tsx) (raw video stays 100% on-device; only extracted landmark frames are sent to `/api/form/analyze`).
- **Status:** MediaPipe Pose wired and verified.

## Step 12: Restarted Local Servers After System Restart
- **Date:** 2026-12-30
- **Action:**
  - Restarted FastAPI backend (`127.0.0.1:8000`) and Vite frontend (`localhost:5173`) after background tasks were stopped by a server restart.
- **Status:** Both servers back online.

## Step 13: Code Cleanup & Security Audit + Hardening
- **Date:** 2026-12-30
- **Action:**
  - **Code Cleanup:** Replaced deprecated `@app.on_event("startup")` with `lifespan`, replaced `datetime.utcnow()` with `datetime.now(timezone.utc)`, and wrapped SQLite writes in `try/finally` blocks.
  - **Security Hardening:**
    - Added `MYOSCOPE_API_KEY` (`X-API-Key` header) auth dependency on all user-data endpoints ([main.py](file:///c:/program%20and%20projects/myoscope/backend/app/main.py)).
    - Restricted CORS to explicit `MYOSCOPE_ALLOWED_ORIGINS` (`localhost:5173`, `127.0.0.1:5173`), `allow_credentials=False`, `GET`/`POST` only.
    - Added sliding-window per-IP rate limiting (`60 req/min`) and security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`).
    - Bounded all inputs in [models.py](file:///c:/program%20and%20projects/myoscope/backend/app/models.py) (`frames` max 600, `limit` 1–100, `notes` max 500 chars, `Point2D` coordinate bounds, `WorkoutLogCreate.exercise` `Literal` allowlist).
  - Added `test_input_validation_bounds` and security header assertions to [test_engines.py](file:///c:/program%20and%20projects/myoscope/backend/tests/test_engines.py).
- **Status:** Hardened and verified.

## Step 14: Production Hosting Guide Provided
- **Date:** 2026-12-30
- **Action:**
  - Provided a step-by-step deployment guide for hosting the FastAPI backend (Render/Railway) and Vite React frontend (Vercel/Netlify), including HTTPS requirements for MediaPipe webcam access, `MYOSCOPE_ALLOWED_ORIGINS` / `MYOSCOPE_API_KEY` configuration, `/api` routing, and SQLite → PostgreSQL persistence notes.
- **Status:** Ready for deployment.

## Step 15: Added `.gitignore` and `frontend/vercel.json`
- **Date:** 2026-12-30
- **Action:**
  - Created [.gitignore](file:///c:/program%20and%20projects/myoscope/.gitignore) excluding `.venv`, `myoscope.db`, `__pycache__`, `node_modules`, `dist`, and `.env` files.
  - Created [vercel.json](file:///c:/program%20and%20projects/myoscope/frontend/vercel.json) with `/api/:path*` rewrite template for production deployment.
- **Status:** Deployment config files ready.
