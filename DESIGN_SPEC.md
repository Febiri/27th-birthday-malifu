# Design Architecture Specification — 27th Birthday PWA (Matilda Koduah Edition)

## 1. Product Vision & Personalization
A bespoke, private native-feeling Progressive Web App built for **Matilda Koduah** on her 27th birthday. Crafted with the polish of an intimate luxury keepsake and engineered with high-craft mobile motion, procedural WebVR graphics, and a live Web Audio prayer studio.

## 2. Color Palette (High-Contrast Dark Luxury)
- **Primary Brand Color (Champagne Gold):** `#F4C464` (Highlight: `#FFE29A`, Glow: `rgba(244, 196, 100, 0.30)`)
- **Accent Color (Velvet Rose):** `#F28BA8` (Soft tint: `rgba(242, 139, 168, 0.18)`)
- **Neutral Surfaces:**
  - Deep Cosmos Canvas: `#070614`
  - Elevated Glass Card: `rgba(18, 15, 42, 0.80)` with `1px solid rgba(244, 196, 100, 0.22)` and soft top specular edge
  - Step 5 Candlelit Sanctuary: `#12080E` → `#291219` warm radial glow
- **Text Contrast (≥ 4.5:1):**
  - Primary Ivory: `#FAF6F0`
  - Secondary Lavender Mist: `#CFC9DE`
  - Muted Caption: `#9C94B8`
  - Dark Ink on Gold CTA: `#140E1F`

## 3. Typography
- **Display / Editorial Serif:** `'Cormorant Garamond', Georgia, serif`
- **UI & Body Sans:** `'Plus Jakarta Sans', system-ui, -apple-system, sans-serif`

## 4. Key Upgrades
- **Pro WebVR Sanctuary (`Step4VRWorld`):** Procedural equirectangular twilight aurora sky dome, reflective starlit sanctuary dais, Three.js additive-blended stardust firefly field, multi-part glowing sky lanterns with sinusoidal drift, **1024×640 HD Canvas-textured glassmorphic love-note shrines** (zero blurry low-res plane text), and a multi-ring **Celestial Astrolabe Golden Star** portal.
- **Built-in Boyfriend Prayer Studio (`Step5AudioPrayer` + `audioManager`):** Supports dropping `/public/audio/prayer-voice-note.mp3` AND provides a discreet Creator Studio recorder (`MediaRecorder` + live waveform + instant playback in Step 5 + one-click `.wav` download) so he can record his real prayer effortlessly.
- **Matilda Koduah Tailored UX:** Personalized copy, artisanal cake shading, brushed-gold scratch cards, and mobile-first `48px+` touch targets with zero horizontal overflow.
