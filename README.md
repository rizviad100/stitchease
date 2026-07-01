# StitchEase

**Perfect Fit. Personalized for You.**

AI-powered body measurement web app built for Evolothon 1.0. Generates accurate body
measurements from two smartphone photos or a live webcam using MediaPipe Pose
Landmarker. 100% client-side — no backend, no photo upload to any server.

---

## Quick start

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. The MediaPipe WASM runtime and model weights are fetched
from public CDN URLs on first use (Google's `storage.googleapis.com` + jsDelivr). An
internet connection is required on first launch to download these, after which the
browser caches them.

---

## What's implemented

| Feature | Status |
|---|---|
| Landing page (Navbar, Hero, How It Works, Feature Cards, Footer) | ✅ |
| Measurement wizard (Name → Gender → Height → Front → Side → Process) | ✅ |
| Per-step validation + animated transitions | ✅ |
| MediaPipe Pose Landmarker integration (33-point, IMAGE mode) | ✅ |
| Height-calibrated measurement engine (8 measurements) | ✅ |
| Skeleton overlay drawn on canvas, exported as JPEG for results | ✅ |
| Visibility-based confidence scoring | ✅ |
| Live webcam capture with real-time skeleton overlay (VIDEO mode) | ✅ |
| Upload-or-webcam toggle per photo step | ✅ |
| Results dashboard: measurement cards, body diagram, tailor table | ✅ |
| cm / inch unit toggle | ✅ |
| PDF export (jsPDF + html2canvas) | ✅ |
| CSV export | ✅ |
| Measurement history (localStorage, view/delete) | ✅ |
| Error boundary for unhandled runtime errors | ✅ |
| 404 page | ✅ |
| No-pose-detected error + retake CTA | ✅ |
| Model load failure recovery | ✅ |
| Mobile responsive | ✅ |

---

## Source structure

```
src/
├── ai/
│   ├── calibration.ts   — pixel→cm scale from known height
│   ├── history.ts       — localStorage measurement history
│   ├── measurement.ts   — 8 tailor measurements from landmarks
│   ├── mediapipe.ts     — pose detection, skeleton drawing, confidence
│   └── session.ts       — sessionStorage wizard→results handoff
├── components/
│   ├── ErrorBoundary.tsx
│   ├── FeatureCards.tsx
│   ├── Footer.tsx
│   ├── Hero.tsx
│   ├── HowItWorks.tsx
│   ├── MeasurementCard.tsx
│   ├── Navbar.tsx
│   ├── ProgressBar.tsx
│   ├── ResultTable.tsx
│   ├── UploadBox.tsx
│   └── WebcamCapture.tsx
├── pages/
│   ├── Dashboard.tsx    — measurement history view
│   ├── Home.tsx         — landing page
│   ├── Measure.tsx      — 6-step wizard
│   └── Results.tsx      — results dashboard + export
├── types/
│   └── measurement.ts   — shared domain types
├── styles/
│   └── globals.css      — design tokens + utility classes
├── App.tsx
└── main.tsx
```

---

## Design tokens

| Token | Value |
|---|---|
| `--color-primary` | `#148BA6` |
| `--color-secondary` | `#F8F6F2` |
| `--color-accent` | `#F4B183` |
| `--color-dark` | `#1E1E1E` |
| Font | Inter |

---

## Measurement method (honest disclosure)

**Directly measured from landmarks:**
- Shoulder width (left→right shoulder landmark pixel distance × cm/px scale)
- Sleeve length (shoulder→elbow + elbow→wrist segments)
- Inseam (hip→knee + knee→ankle segments)

**Estimated via anthropometric ratios:**
- Chest, waist, hip, neck, thigh circumferences are computed using documented
  depth-to-width ratios from standard body-proportion studies, fed into Ramanujan's
  ellipse circumference formula. MediaPipe's 33-point model provides joint *centers*
  on a 2D plane and cannot capture body depth from a single camera angle — the depth
  ratios fill this gap the same way a tailor mentally fills it from a quick visual
  assessment. All estimates are clearly labeled as such in the UI.

