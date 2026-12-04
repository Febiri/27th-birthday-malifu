# 27th Birthday — Interactive Pipeline PWA

A private, mobile-first Progressive Web App built as a 6-stage surprise journey featuring a locked progression pipeline, an install gatekeeper, a reset-on-wrong mind game, interactive birthday candles, a 360° A-Frame WebVR sky world, an audio prayer with a real-time HTML5 Canvas visualizer, and scratch-off promise cards with "Keep Forever" replay mode.

---

## 1. Where to Drop Her Photo & Your Audio Files

Replace the placeholder files in `public/` with your real files (keep the exact filenames):

| Asset | Exact Path | Notes |
| --- | --- | --- |
| App Icon (192×192) | `public/icons/icon-192.png` | Cropped square photo of her (PNG, `192x192`) |
| App Icon (512×512) | `public/icons/icon-512.png` | Cropped square photo of her (PNG, `512x512`) |
| iOS Home Screen Icon | `public/icons/apple-touch-icon.png` | Cropped square photo of her (PNG, `180x180`) |
| Happy Birthday Song | `public/audio/birthday-song.mp3` | Plays when Question 4 is solved and softly into VR |
| Prayer Voice Note | `public/audio/prayer-voice-note.mp3` | Plays with the live golden Canvas waveform visualizer |

> **Tip:** Until you drop your real `.mp3` recordings into `public/audio/`, the app plays a built-in Web Audio chime/harmonic preview automatically so you can test every stage immediately.

---

## 2. Easy Content Customization

All personal text lives in a single file:

- `src/config/content.js` (also re-exported by `src/config/questions.js`)
  - `recipientName` & `age`
  - `questions`: The 4 funny mind-game questions, answer choices, `correctIndex`, and custom `wrongMessage` teasing popups
  - `vrWorld.messages`: The 4 floating 360° VR sky messages
  - `finale.promises`: The 3 scratch-off Promise Cards

---

## 3. Local Development & Mobile Testing

```bash
npm install
npm run dev
```

To test production PWA behavior (including `service-worker.js` registration):

```bash
npm run build
npm run preview
```

> **Note on Mobile Sensors & PWA Install:** iOS Safari and Android Chrome require **HTTPS** for PWA installation (`beforeinstallprompt` / Standalone mode) and `DeviceOrientationEvent.requestPermission()` (gyroscope VR look-around). Deploying to Vercel or Netlify gives you free automatic HTTPS in under a minute.

---

## 4. Free HTTPS Deployment (Vercel or Netlify)

### Option A: Vercel (Recommended)
1. Push this project folder to a private or public GitHub repository (or install the Vercel CLI: `npm i -g vercel`).
2. Run `vercel --prod` (or import the repo in [vercel.com](https://vercel.com)).
3. Vercel auto-detects **Vite** (`npm run build` → `dist/`) and serves it over HTTPS with `vercel.json` headers configured.

### Option B: Netlify
1. Run `npm run build` to generate `dist/`.
2. Drag and drop the `dist/` folder onto [app.netlify.com/drop](https://app.netlify.com/drop), or connect your Git repo (`Build command: npm run build`, `Publish directory: dist`).
3. Share the generated `https://...netlify.app` link directly with her!
