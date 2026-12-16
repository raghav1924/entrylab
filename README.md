# EntryLab — CSS `@starting-style`, `allow-discrete` & `interpolate-size` Studio

![EntryLab Studio Overview](docs/screenshots/01-studio-overview.png)

**EntryLab** is a **TypeScript** (`Next.js 15`, `React 19`, `Tailwind CSS`) visual workbench for designing, auditing, and exporting native **CSS `@starting-style`**, **`transition-behavior: allow-discrete`**, and **`interpolate-size: allow-keywords`** (`calc-size()`) animations, paired with a lightweight **FastAPI** preset persistence backend.

Built as **Build #36** (TypeScript edition) with a Light-first Dual Theme (`#F6F7F5` canvas, `#FFFFFF` elevated Bento cards, `#C7F241` electric lime accents, and an animated `ENTRYLAB` footer wordmark), reusable **RenderJet** spatial stage components, and **RenderJoy** Web Audio API tactile feedback.

---

## Full Workbench & Footer

![EntryLab Full Workbench](docs/screenshots/02-full-workbench.png)

---

## Why EntryLab?

Modern CSS now natively supports:
- **`@starting-style`** — declaring initial entry keyframes when elements transition from `display: none` or mount into the DOM.
- **`transition-behavior: allow-discrete`** — deferring `display` / `overlay` flips until exit transitions finish.
- **`interpolate-size: allow-keywords` & `calc-size()`** — animating `height: 0` smoothly to `height: auto` without `ResizeObserver` or JS height measurement.

EntryLab lets you test these primitives in slow motion (`0.25x` / `0.5x` / `1x`), toggle individual flags to immediately observe why exit snaps occur, inspect the Enter/Hold/Exit telemetry curve, and export zero-runtime **Native CSS**, **React JSX**, and **Tailwind CSS v4** snippets.

---

## Architecture & Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | Next.js 15 (App Router), React 19, TypeScript 5.7, Tailwind CSS |
| **Spatial & Audio** | `components/renderjet/SpatialEntryStage.tsx` (RenderJet), `lib/renderjoy/sound-engine.ts` (RenderJoy) |
| **Core Engine** | `lib/entryEngine.ts` (`evaluateEntryTimeline`, `auditEntryConfig`, `generateEntryCode`) |
| **Backend API** | Python FastAPI (`backend/main.py`, port `8106`) |
| **Testing** | Node.js built-in test runner (`tests/entry.test.ts`) + Python `unittest` (`backend/test_api.py`) |

---

## Getting Started

### 1. Frontend (Next.js)
```bash
npm install
npm run dev
```
Open [http://localhost:8105](http://localhost:8105) in your browser.

### 2. Backend (FastAPI)
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --port 8106 --reload
```

### 3. Run Typecheck, Tests & Production Build
```bash
npm run typecheck
npm test
npm run build
backend/.venv/bin/python -m unittest backend/test_api.py
```

---

## License

MIT © 2026 Jatin Sharma
