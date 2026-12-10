# Workout & Activity Tracker

A mobile-first React + TypeScript + Tailwind CSS PWA for local-first workout logging.

## Run locally

```bash
npm install
npm run dev
```

Open the local Vite URL on a phone or use the project Preview. Production output is created with `npm run build`.

## What is included

- Fluid layout with `min-h-dvh`, safe-area padding, flexible cards, and large touch targets.
- PWA manifest, Apple touch icon, and a cache-first service worker.
- Natural-language parsing for runs, strength sessions, sports, distance, duration, pace, calories, heart rate, sets, reps, and weight.
- Browser MediaRecorder + Web Speech API when available, with editable transcript fallback.
- Screenshot import flow with editable OCR-style draft and two included realistic mock summary screens.
- Local `localStorage` persistence, JSON/CSV export, per-log confirmation, bulk selection, and clear-all controls.

## Privacy

All saved records stay in the browser's localStorage. Raw transcript/OCR text is visible in the draft and can be removed before saving. There is no backend requirement.
