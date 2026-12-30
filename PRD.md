# MyoScope — Product Requirements Document (PRD)

**Project:** MyoScope (*"See which muscle works, why form breaks, and what to eat for your goal."*)  
**Team:** MUDRA TECH | **Event:** Dronathon 2026 (Fitness & Sports)  
**Document Version:** 1.0 (MVP Specification)  
**Date:** 2026-12-30  

---

## 1. Key Assumptions (Locked for MVP)
Because the team confirmed proceeding with defaults from the pitch deck, this PRD locks the following baseline assumptions:
- **Beachhead User:** Solo gym-goers and calisthenics athletes training without a biomechanics coach. (Multi-athlete academy/coach dashboards are deferred to Phase 4.)
- **MVP Movement Scope:** 2 full pose-analyzed movements (**Barbell/Bodyweight Squat** and **Push-up**), 1 checklist-based module (**Cricket / Combat / Swimming** video self-review checklist), and remaining sports represented as **sport profiles**.
- **Capture UX:** Post-set **side-on clip recording** guided by an on-screen camera alignment overlay (rather than real-time in-ear audio coaching during a live set).
- **Privacy & Safety:** Raw video stays **100% on-device**; only computed joint angles, fault flags, workout logs, and nutrition targets are persisted to the backend. All feedback includes a non-medical educational disclaimer.

---

## 2. Problem Statement
Most gym-goers, college athletes, and grassroots players train without access to a qualified biomechanics or strength coach. This creates three compounding failures:
1. **Uncorrected Form Faults Become Injuries:** Subtle mechanical breakdowns—such as knee valgus during squats, lumbar rounding, or flared elbows—go unnoticed until they cause acute or chronic injury (e.g., ACL/MCL strain, lower-back or shoulder impingement).
2. **Blind Training Volume & Muscle Imbalances:** Standard workout loggers count sets and reps but fail to surface weekly muscle-group bias (e.g., heavy pushing vs. neglected pulling) or dangerous week-over-week volume spikes (>10–15%).
3. **Disconnected, Generic Nutrition:** Calorie and macro calculators ignore the user's specific training goal (cut, bulk, recomp, strength, combat) and actual logged training workload.

**Core Insight:** Many training injuries are preventable with early, accessible form correction and workload monitoring—not just treatable after the fact.

---

## 3. Target User

### Primary Persona (MVP): Solo Gym-Goer / Calisthenics Athlete ("Aarav, 21")
- **Context:** College student or young professional training 3–5×/week at a commercial/college gym or calisthenics park without a personal trainer.
- **Pain Points:** Unsure if squat depth or push-up elbow path is safe; has experienced nagging knee/shoulder soreness; overwhelmed by conflicting YouTube form advice and generic TDEE calculators.
- **Needs:** Quick, phone-based form check using a tripod/prop, plain-English fixes, visibility into which muscles are actually getting worked, and clear daily protein/macro targets tied to his goal.

### Secondary Personas (Later Phases)
- **Grassroots / College Coaches & Academies** (Cricket academies, football clubs, combat gyms): Need scalable form checklists, injury-risk alerts, and squad-level workload visibility.

---

## 4. User Stories

| ID | As a... | I want to... | So that... | Priority |
| :--- | :--- | :--- | :--- | :--- |
| **US-1** | Solo lifter | See an on-screen side-view camera guide before recording my set | My phone is positioned at the right distance and angle for accurate 2D pose tracking. | MVP |
| **US-2** | Solo lifter | Record a short set clip and see rep-by-rep joint angles and flagged form faults | I understand *why* my form broke (e.g., knee valgus ~12°) and get a plain-language cue to fix it. | MVP |
| **US-3** | Solo lifter | View a weekly Muscle-Bias Heatmap based on my logged sets | I can spot undertrained muscle groups before imbalances develop. | MVP |
| **US-4** | Solo lifter | Receive automatic warnings when my weekly volume jumps >10–15%, push:pull ratio skews, or the same fault repeats 3+ sessions | I can deload or run a corrective drill before getting injured. | MVP |
| **US-5** | Solo lifter | Log joint/muscle pain during or after a session and get a smart, low-impact exercise substitute | I can keep training safely without aggravating the sore area. | MVP |
| **US-6** | Athlete | Set my fitness goal (Cut, Bulk, Recomp, Strength, Combat) and see explainable BMR, TDEE, and protein-first macro targets | My nutrition directly supports my training goal and logged activity. | MVP |
| **US-7** | Cricket / Combat athlete | Use a sport-specific checklist + video self-review module | I can evaluate technique even when 2D pose doesn't cover complex multi-plane sports. | Phase 2 |
| **US-8** | Academy coach | View form-fault trends and injury-risk flags across multiple athletes | I can intervene early across my squad at near-zero cost. | Phase 4 |

---

## 5. Core Features (MVP vs. Later)

### 5.1 MVP (Phase 1 — Dronathon 2026 Build)
1. **Guided Capture & On-Device Perception**
   - Phone camera with on-screen side-angle & distance guide.
   - On-device **MediaPipe Pose** extracting **33 body landmarks** per frame (no raw video uploaded).
2. **Form Analysis & JSON Rules Engine (2 Full Movements: Squat & Push-up)**
   - Vector angle calculation: $\theta = \arccos\left(\frac{A \cdot B}{|A||B|}\right)$ across key joints (hip-knee-ankle, shoulder-elbow-wrist, torso/hip alignment).
   - Rep-by-rep angle curve visualization (e.g., knee angle vs. 90° depth threshold).
   - Deterministic JSON rules engine mapping angle/alignment thresholds to plain-language cues and injury risks (e.g., *Knee valgus during descent → "Widen your stance slightly and drive the knees out."*).
3. **Muscle-Bias Map**
   - Aggregates logged exercises using published muscle-activation weights into a weekly visual heatmap.
4. **Injury-Risk Engine**
   - **Volume Spike Check:** Flags >10–15% week-over-week set/rep increases.
   - **Push:Pull Ratio Check:** Flags pressing volume far outweighing pulling volume.
   - **Repeated Fault Escalation:** Escalates to a stronger warning, corrective drill, or deload suggestion when the same fault appears in 3+ consecutive sessions.
   - **Pain → Smart Substitute:** Logging pain triggers a low-impact alternative exercise for that session.
5. **Goal-Based Nutrition Engine**
   - **Mifflin-St Jeor** BMR → **TDEE** (activity multiplier) → **Goal Adjustment** (Cut, Bulk, Recomp, Strength, Combat) → **Protein-first Macro Split** (Protein / Carbs / Fat) with explainable breakdown.
   - Note: For **Combat**, explicitly surfaces a guardrail that competition weight cuts require a coach/medical supervisor.
6. **Backend & Data Layer**
   - **FastAPI** backend + **SQLite** (MVP local/demo) ready to migrate to **PostgreSQL**.
   - **React Native / Flutter** mobile client sharing a unified data model across all 4 engines.

### 5.2 Later Phases (Post-MVP Roadmap)
- **Phase 2 (Breadth):** Sport-specific checklist + video self-review modules for cricket, combat, and swimming; guided mobility flows.
- **Phase 3 (Accuracy):** Depth/stereo camera support to overcome 2D depth-axis limitations; ML-based good-vs-bad form classifier trained on labeled rep curves.
- **Phase 4 (Scale):** Additional sport profiles; coach/academy multi-athlete dashboards for colleges, gyms, and grassroots academies.

---

## 6. Success Metrics

### Product & Engagement Metrics (MVP / Pilot)
- **Activation Rate:** % of new users who complete 1 guided form-analysis clip + set their nutrition goal within 24 hours of onboarding (Target: ≥ 60%).
- **Form-Check Completion Rate:** % of started recordings that pass the camera guide and produce a valid rep-angle analysis (Target: ≥ 80%).
- **Fault Correction Rate:** % of users who resolve a flagged fault within 3 subsequent sessions on the same movement (Target: ≥ 40%).
- **Weekly Retention (W4):** % of active users logging ≥ 2 sessions/week at Week 4.

### Technical & Quality Metrics
- **On-Device Inference Latency:** MediaPipe Pose landmark extraction + angle computation completes at ≥ 15–30 FPS on mid-range smartphones, or post-set clip processing < 5 seconds for a 30-second clip.
- **Angle Accuracy:** Within ±5° of manual goniometer/ground-truth annotation on well-framed side-on clips.
- **Crash-Free Sessions:** ≥ 99% across Android/iOS demo devices.

---

## 7. Edge Cases & Mitigations

| Category | Edge Case | Mitigation |
| :--- | :--- | :--- |
| **Camera & 2D Pose** | Poor lighting, baggy clothing, or occluded joints (e.g., barbell plates blocking hip landmark). | Enforce pre-recording camera guide; check landmark visibility/confidence score before computing angles; prompt user to re-frame if confidence < threshold. |
| **Camera & 2D Pose** | Depth-axis movement distortion (e.g., knee valgus viewed purely from strict 90° side-on vs. slight 45° front-angle). | State 2D pose depth-axis limit upfront; calibrate camera guide angle per exercise (e.g., 45° front-oblique for knee valgus, 90° side-on for squat depth/back angle); defer true 3D to Phase 3 depth/stereo camera. |
| **Form Rules** | Partial reps, pause reps, or user walking into/out of frame before/after set. | Require minimum rep ROM threshold and velocity/state-machine cycle (descent → bottom → ascent) to count a rep; trim idle frames. |
| **Injury-Risk Engine** | Brand-new user with < 2 weeks of history (no baseline for 10–15% volume spike). | Suppress volume-spike warnings during Week 1–2 baseline collection; show "Building your baseline" state. |
| **Injury-Risk Engine** | User logs acute/sharp pain or dizziness. | Display clear non-medical warning advising to stop the exercise and consult a qualified clinician—do not merely swap exercises for severe pain. |
| **Nutrition Engine** | Extreme user inputs (e.g., unrealistic deficit, underweight BMI, or combat competition weight-cut). | Clamp calorie deficits to safe floors; enforce minimum protein/fat bounds; display coach-supervision notice for combat weight cuts. |
| **Connectivity** | Gym basement has no internet connection. | Run MediaPipe Pose and angle/rules logic 100% on-device; queue workout/nutrition logs locally and sync to FastAPI when online. |

---

## 8. Out-of-Scope (Explicitly Excluded from MVP)
- **Live real-time 3D/depth-camera tracking** (Phase 3).
- **Automated live scoring for combat sports or swimming** (handled via checklists + video self-review in Phase 2, as they require extra hardware/multi-angle capture).
- **Multi-athlete coach/academy admin portals & billing** (Phase 4).
- **Wearable/smartwatch ECG, HRV, or IMU sensor integration**.
- **Social feeds, leaderboards, or user-generated video sharing**.
- **Medical diagnosis, physical therapy prescriptions, or automated meal-plan grocery ordering**.
- **Custom ML form-classifier training** (MVP uses deterministic, explainable JSON rules on joint angles).
