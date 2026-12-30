# MyoScope — Product Design Brief (MVP)

**Source:** [PRD.md](file:///c:/program%20and%20projects/myoscope/PRD.md) & Dronathon 2026 Pitch Deck  
**Target Platform:** Responsive Web Application (Desktop-first + Mobile-web)  
**Visual Language:** **Professional Light-Mode Surrealism** — gallery-grade editorial clarity meets biomechanical precision. Inspired by clean metaphysical art (architectural arches, floating horizon lines, suspended plumb lines, anatomical line-art with orbital joint nodes) rendered in airy, light mineral tones.

---

## 1. Core User Flows

### Flow A: Onboarding & Nutrition Goal Setup (First-Time User)
1. **Welcome & Privacy Promise** ("Raw video stays on your phone. Non-medical biomechanics guidance.")
2. **Profile & Biometrics** (Age, sex, height, weight, activity level)
3. **Training Goal Selection** (Cut / Bulk / Recomp / Strength / Combat)
4. **Explainable Macro Reveal** (Shows BMR → TDEE → Goal Adjustment → Protein-first Macro Split) → Lands on **Home Dashboard**

### Flow B: Guided Form Check (Squat / Push-up)
1. Tap **"+ Form Check"** (Center FAB or Home CTA) → **Select Exercise** (Squat, Push-up, or Sport Checklist)
2. **Camera Alignment Guide** (On-screen silhouette + angle/distance indicator: *"Place phone 2m away, 45°–90° side-on"*; green border when full body landmarks detected)
3. **Record Clip** (User performs set → taps Stop)
4. **On-Device Processing** (<5s MediaPipe 33-landmark extraction + angle math + JSON rules check)
5. **Rep & Fault Results Screen**:
   - Rep-by-rep **Joint Angle Curve** (e.g., Knee angle vs. 90° depth limit)
   - **Fault Cards** with severity badge, risk note, and plain-language cue (*"Widen your stance slightly and drive the knees out"*)
   - Action: **"Save Set to Log"** → Updates Muscle-Bias Heatmap + Injury-Risk Engine

### Flow C: Injury-Risk & Pain Substitute Loop
1. User views **Home / Risk Banner** or logs a workout set
2. **Trigger 1 (Proactive):** Weekly volume jump >10–15%, skewed Push:Pull ratio, or 3+ consecutive sessions with same fault → **Escalated Risk Card** (Warning + Corrective Drill or Deload)
3. **Trigger 2 (Reactive):** User taps **"Log Pain / Soreness"** → Selects body area + severity (Mild/Moderate vs. Sharp/Acute)
   - *Mild/Moderate:* Suggests **Smart Low-Impact Substitute** (1-tap swap into today's session)
   - *Sharp/Acute:* Shows **Stop & Consult Clinician** safety modal (blocks exercise swap)

### Flow D: Weekly Muscle-Bias & Nutrition Check-In
1. User opens **Muscle Map Tab** → Inspects weekly anatomical/bar heatmap (Push vs. Pull, Quads/Glutes/Core)
2. Taps an undertrained muscle group → Sees recommended exercises to balance the week
3. User opens **Nutrition Tab** → Views today's protein-first macro ring, goal rationale, and quick-adjusts if training days change

---

## 2. Screen Inventory (MVP — 10 Core Screens)

| ID | Screen Name | Tab / Entry Point | Purpose |
| :--- | :--- | :--- | :--- |
| **S1** | **Onboarding & Goal Wizard** | First launch | Collect biometrics, goal, and show privacy + non-medical disclaimer |
| **S2** | **Home Dashboard** | Tab 1 (`Home`) | Today's summary: active risk alerts, quick Form Check CTA, macro snapshot, recent sets |
| **S3** | **Exercise & Mode Picker** | `+ Form Check` CTA | Choose Squat (Full), Push-up (Full), or Sport Checklist |
| **S4** | **Guided Camera Capture** | From S3 | Live pose skeleton overlay + alignment/distance guide + Record button |
| **S5** | **Form Analysis Results** | Post-capture | Angle curve chart, rep count, fault cards with plain-language cues, Save Set CTA |
| **S6** | **Muscle-Bias Heatmap** | Tab 2 (`Muscles`) | Weekly body/group heatmap, Push:Pull ratio meter, undertrained muscle nudges |
| **S7** | **Injury-Risk & Drills** | Tab 3 (`Risk`) / Alert | Volume spike chart, repeated-fault tracker, corrective drills, deload guidance |
| **S8** | **Pain Log & Substitute Sheet** | Modal from S2 / S7 | Body-part selector, pain severity, smart low-impact substitute or medical stop |
| **S9** | **Goal Nutrition** | Tab 4 (`Nutrition`) | BMR → TDEE → Goal math breakdown, donut macro split, daily protein-first targets |
| **S10** | **Profile & Settings** | Header Avatar | Edit goal/biometrics, offline sync status, privacy/data controls, disclaimers |

---

## 3. Screen Layouts (Structural Wireframes)

- **S1 — Onboarding Wizard:** Progress stepper (top) → Single-question card with large tap targets (middle) → Sticky primary CTA (`Continue`) at bottom.
- **S2 — Home Dashboard:**
  - *Top:* Greeting + Goal Pill (`Recomp · 2,450 kcal`) + Settings Avatar.
  - *Alert Slot (conditional):* High-visibility Risk Banner (Coral/Amber) if volume spike or 3-session fault exists.
  - *Primary Card:* **"Check Your Form"** hero card with Squat / Push-up quick-launch pills.
  - *2-Column Summary Row:* Mini Muscle-Bias preview (left) + Daily Protein/Macro progress (right).
  - *Bottom:* Recent Sessions list + Persistent 4-tab bar with raised center `+` button.
- **S3 — Exercise Picker:** Searchless clean list of 2 **Full Pose** cards (with "Camera + Angles" badge) + 1 **Checklist** card + locked "Coming Soon" sport profile chips.
- **S4 — Guided Camera Capture:** Full-bleed camera viewfinder → Top translucent status pill (`Alignment: Good · Side-on 90°`) → Semi-transparent body guide outline + live MediaPipe keypoints → Bottom oversized Record/Stop button + `Switch Angle` toggle.
- **S5 — Form Analysis Results:**
  - *Top:* Video scrubbable thumbnail with skeleton overlay + Rep selector pills (`All`, `Rep 1`..`Rep 5`).
  - *Middle:* **Joint Angle Curve** (line chart with dashed `90° Depth Limit` threshold).
  - *Lower:* **Fault Detected Cards** (Red/Coral left-border accent, Risk tag, Plain-language Cue) + **"Clean Reps"** summary.
  - *Sticky Footer:* `Save to Log` (Primary) + `Re-record` (Secondary).
- **S6 — Muscle-Bias Heatmap:** Week selector (`< This Week >`) → Front/Back SVG body heatmap (intensity-shaded) → **Push : Pull Ratio** horizontal balance bar → List of muscle groups sorted by sets.
- **S7 — Injury-Risk & Drills:** Overall Risk Status Badge (`Low` / `Elevated` / `Action Needed`) → 3 stacked diagnostic cards (**Volume Spike**, **Push:Pull Balance**, **Repeated Faults**) → Expandable **Corrective Drill** cards + `Log Pain` button.
- **S8 — Pain Log & Substitute Sheet (Bottom Sheet):** Joint/muscle chip selector → 3-level Severity toggle (`Mild`, `Moderate`, `Sharp/Acute`) → Dynamic output: either **Smart Substitute Card** (`Swap Squat → Goblet Box Squat / Glute Bridge`) or **Stop Training Notice**.
- **S9 — Goal Nutrition:** Goal switcher pill → **Formula Chain Stepper** (`BMR 1,720 → TDEE 2,666 → Recomp -150 = 2,516 kcal`) → Donut chart (Protein / Carbs / Fat) → 3 horizontal macro progress/target cards (Protein highlighted first).
- **S10 — Profile & Settings:** Biometrics summary → Offline Queue indicator (`All sets synced` / `2 pending`) → Privacy badge (`Video never leaves device`) → Disclaimer link.

---

## 4. Component List

### Core UI Primitives
- `AppHeader`, `BottomTabBar` (4 tabs + center `+` action), `BottomSheet`
- `PrimaryButton`, `SecondaryButton`, `PillChip`, `SegmentedControl`
- `StatusBadge` (`Safe`, `Warning`, `Fault`, `Offline`)
- `Card` (Standard Surface, Highlight/Alert Card, Expandable Accordion)

### Domain-Specific Components
- `CameraAlignmentOverlay` (silhouette + landmark confidence ring)
- `PoseSkeletonRenderer` (33-landmark canvas overlay for recorded clip)
- `AngleCurveChart` (time-series line chart with threshold reference line)
- `FaultCueCard` (fault title, degree deviation, injury risk tag, 1-line coaching cue)
- `MuscleHeatmapSVG` (interactive front/back body map with 5-step intensity scale)
- `PushPullBalanceBar` (diverging ratio bar with target zone)
- `MacroDonutChart` + `FormulaChainStepper` (BMR → TDEE → Goal → Macros)
- `PainSubstituteCard` (before/after exercise swap + medical stop variant)

---

## 5. Design Tokens (Light-Mode Professional Surrealism)

### Colors (Airy, Mineral & Editorial)
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `color.bg.canvas` | `#FAF9F6` | Warm alabaster/ivory page background |
| `color.bg.surface` | `#FFFFFF` | Porcelain cards with crisp `1px` architectural borders |
| `color.bg.mist` | `#F1F4F8` | Secondary panels, chart wells, subtle horizon bands |
| `color.bg.peachMist` | `#FDF1ED` | Soft surrealist wash for fault callouts & active highlights |
| `color.bg.irisMist` | `#F2F0FA` | Subtle metaphysical accent wash (nutrition/recovery insights) |
| `color.text.primary` | `#141B29` | Deep ink navy for editorial headings & primary copy |
| `color.text.secondary` | `#556275` | Muted slate for axis labels, metadata, captions |
| `color.brand.vermilion` | `#E2583E` | Primary CTAs, active joint-angle nodes, fault indicators |
| `color.brand.iris` | `#6D62D6` | Secondary surrealist accent (arc trajectories, macro carbs) |
| `color.semantic.success` | `#1F8A5B` | Safe joint-angle range, balanced Push:Pull ratio |
| `color.semantic.warning` | `#C87A19` | Volume spike (+10–15%), mild imbalance |
| `color.semantic.danger` | `#C93B2B` | Severe fault, acute pain stop notice |
| `color.border.hairline` | `#DCE2EA` | `1px` architectural gridlines, arches, card borders |

### Surrealist Visual Motifs (Professional Restraint)
- **Architectural Framing:** Subtle arched card headers or thin `1px` geometric horizon/plumb lines connecting the 4 intelligences.
- **Anatomical Line-Art & Orbital Joints:** Minimalist human figure contours with glowing vermilion/iris orbital rings at Hip, Knee, and Ankle landmarks.
- **Soft Cast Shadows:** Dreamlike, diffused ambient shadows (`0 20px 50px rgba(20, 27, 41, 0.05)`) rather than harsh drop shadows.

### Typography Scale
- **Display / Editorial Headings:** `Fraunces` or `Instrument Serif` (gives the refined, gallery-surrealist character)
- **UI & Body:** `Plus Jakarta Sans` or `Inter`
- **Angles & Metrics:** `JetBrains Mono` / tabular numerals (`font-variant-numeric: tabular-nums`)
- `type.display`: `36px / 42px`, Regular/Medium — Hero & section titles
- `type.h1`: `24px / 30px`, SemiBold (`600`) — Panel headers
- `type.h2`: `18px / 24px`, SemiBold (`600`) — Card titles, fault names
- `type.body`: `15px / 22px`, Regular (`400`) — Coaching cues, descriptions
- `type.caption`: `13px / 18px`, Medium (`500`) — Labels, formula steps, badges
- `type.micro`: `11px / 14px`, SemiBold (`600`), uppercase tracking `0.08em` — Eyebrows

### Spacing, Radii & Elevation (4px Grid)
- **Spacing:** `xs: 4px`, `sm: 8px`, `md: 12px`, `lg: 16px`, `xl: 24px`, `2xl: 32px`, `3xl: 48px`
- **Web Container:** Max-width `1200px`, `24px`–`32px` desktop gutters
- **Radii:** `sm: 8px` (badges/inputs), `md: 16px` (cards), `lg: 24px` (hero/bento panels), `arch: 999px 999px 16px 16px` (optional surrealist arch cards), `full: 9999px` (pills)
- **Elevation:** `1px solid #DCE2EA` hairlines + soft diffused float `0 18px 40px rgba(20, 27, 41, 0.04)`.

---

## 6. UI States (Empty / Loading / Error / Success)

| Screen / Flow | Empty State | Loading State | Error State | Success State |
| :--- | :--- | :--- | :--- | :--- |
| **Camera & Analysis (S4–S5)** | No clips yet: *"Record your first Squat or Push-up set to see your angle curve."* + `Start Guide` CTA. | Skeleton pulse + *"Extracting 33 landmarks & checking joint angles..."* (progress bar, <5s). | **Low confidence / occlusion:** *"Couldn't see your hip/knee clearly. Step back 0.5m and ensure good lighting."* + `Retry`. | Angle curve rendered + rep count + either *"Clean form! All reps in safe range"* or specific `FaultCueCard`s. |
| **Muscle-Bias Map (S6)** | All body regions neutral grey + *"Log 1 session to light up your weekly muscle map."* | Shimmering SVG silhouette + placeholder bars. | *"Couldn't load weekly history."* + `Retry` (falls back to local SQLite cache). | Color-graded heatmap + Push:Pull ratio badge (`Balanced` / `Push-heavy`). |
| **Injury-Risk Engine (S7)** | **Cold-start (<2 weeks):** *"Building your baseline (Week 1 of 2). Keep logging to unlock spike alerts."* | Skeleton cards. | *"Risk calculation unavailable offline for synced history."* | Clear status (`All Clear` or actionable `Warning + Drill` card). |
| **Goal Nutrition (S9)** | *"Set your goal in 30 seconds to get protein-first targets."* | Shimmering donut + 3 macro bars. | **Invalid/extreme input:** Inline validation (*"Deficit capped for safety; consult a coach for combat cuts."*). | Donut chart + BMR/TDEE/Goal formula chain + daily grams. |

---

## 7. Accessibility Notes (WCAG 2.1 AA)
1. **Color Contrast:** `#0F1E36` on `#FFFFFF` (>14:1) and `#0F1E36` on `#F4F6F9` (>12:1) exceed AAA. Avoid `#F24C2B` coral for small body text on white—use `#F24C2B` for large icons/buttons (white text on `#F24C2B` or dark `#B83218` for small text) to meet ≥4.5:1 AA contrast.
2. **Colorblind-Safe Encoding:** Never rely on color alone for form faults or heatmap intensity. Pair **colors with icons and text labels** (`✓ Safe`, `▲ Warning`, `● Fault`) and use **opacity + pattern/labels** on the muscle heatmap.
3. **Touch Targets:** Minimum `48 × 48 dp` tap targets across all buttons, rep pills, and pain-log chips (critical for sweaty hands / gym-floor use).
4. **Screen Reader & VoiceOver:**
   - Every `AngleCurveChart` and `MuscleHeatmapSVG` must expose a concise `accessibilityLabel` summary (e.g., *"Squat Rep 3: Minimum knee angle 85 degrees, knee valgus detected"*).
   - Camera alignment guide must announce alignment state changes politely (`"Full body in frame, ready to record"`).
5. **Dynamic Type & Reduced Motion:** Support OS font scaling up to 200% without clipping cards; respect `prefers-reduced-motion` by disabling chart draw-in animations and skeleton transitions.
