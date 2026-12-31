import React, { useEffect, useMemo, useRef, useState } from 'react';
import 'aframe';
import { motion } from 'framer-motion';
import { Compass, Sparkles } from 'lucide-react';
import { BIRTHDAY_CONFIG } from '../config/content';
import { audioManager } from '../utils/audioManager';

/**
 * Helper: wrap text cleanly inside a 2D canvas.
 */
function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  const lines = [];

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      lines.push(line);
      line = words[i];
    } else {
      line = testLine;
    }
  }
  if (line) lines.push(line);

  const totalHeight = lines.length * lineHeight;
  let startY = y - totalHeight / 2 + lineHeight / 2;
  lines.forEach((l) => {
    ctx.fillText(l, x, startY);
    startY += lineHeight;
  });
}

/**
 * Draw rounded rectangle path on 2D canvas.
 */
function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Register custom A-Frame components once for professional procedural VR visuals.
 */
function registerVRComponents() {
  if (typeof window === 'undefined' || !window.AFRAME) return;
  const { AFRAME, THREE } = window;

  // 1. Procedural Twilight Aurora & Milky Way Sky Dome
  if (!AFRAME.components['aurora-sky']) {
    AFRAME.registerComponent('aurora-sky', {
      init() {
        const canvas = document.createElement('canvas');
        canvas.width = 2048;
        canvas.height = 1024;
        const ctx = canvas.getContext('2d');

        // Sky vertical gradient
        const skyGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
        skyGrad.addColorStop(0.0, '#04030D');
        skyGrad.addColorStop(0.38, '#0D0926');
        skyGrad.addColorStop(0.62, '#1D123D');
        skyGrad.addColorStop(0.78, '#2B1637');
        skyGrad.addColorStop(1.0, '#090616');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Soft glowing aurora ribbons
        const drawRibbon = (cx, cy, rx, ry, color) => {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.scale(1, ry / rx);
          const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
          g.addColorStop(0, color);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(0, 0, rx, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        };

        drawRibbon(480, 380, 460, 140, 'rgba(130, 92, 230, 0.22)');
        drawRibbon(1120, 340, 520, 160, 'rgba(242, 139, 168, 0.16)');
        drawRibbon(1680, 410, 420, 130, 'rgba(244, 196, 100, 0.15)');
        drawRibbon(920, 520, 680, 110, 'rgba(98, 200, 198, 0.10)');

        // Deterministic crisp starfield painted into sky dome
        for (let i = 0; i < 1400; i++) {
          const sx = ((i * 9301 + 49297) % 233280) / 233280 * canvas.width;
          const sy = (((i * 49297 + 9301) % 233280) / 233280) * (canvas.height * 0.72);
          const radius = i % 19 === 0 ? 2.1 : i % 5 === 0 ? 1.3 : 0.75;
          const alpha = 0.25 + ((i * 17) % 75) / 100;
          ctx.fillStyle =
            i % 13 === 0
              ? `rgba(244, 196, 100, ${alpha})`
              : i % 17 === 0
              ? `rgba(242, 139, 168, ${alpha})`
              : `rgba(250, 246, 240, ${alpha})`;
          ctx.beginPath();
          ctx.arc(sx, sy, radius, 0, Math.PI * 2);
          ctx.fill();
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;
        const geo = new THREE.SphereGeometry(65, 48, 32);
        const mat = new THREE.MeshBasicMaterial({
          map: texture,
          side: THREE.BackSide,
          fog: false,
        });
        this.mesh = new THREE.Mesh(geo, mat);
        this.el.setObject3D('mesh', this.mesh);
      },
      tick() {
        if (this._video && this._video.readyState >= 2 && this._paintFrame) {
          this._paintFrame(this._video, this._video.videoWidth, this._video.videoHeight);
        }
      },
      remove() {
        if (this._video) {
          this._video.pause();
          this._video.src = '';
          this._video = null;
        }
        if (this.mesh) {
          this.mesh.geometry.dispose();
          this.mesh.material.map?.dispose();
          this.mesh.material.dispose();
        }
      },
    });
  }

  // 1b. Starlight Reflective Water Mirror Texture
  if (!AFRAME.components['starlit-lake']) {
    AFRAME.registerComponent('starlit-lake', {
      init() {
        const canvas = document.createElement('canvas');
        canvas.width = 1024;
        canvas.height = 1024;
        const ctx = canvas.getContext('2d');

        const grad = ctx.createRadialGradient(512, 512, 20, 512, 512, 512);
        grad.addColorStop(0.0, '#281A5C');
        grad.addColorStop(0.28, '#1A1142');
        grad.addColorStop(0.65, '#0E0926');
        grad.addColorStop(1.0, '#070516');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 1024, 1024);

        // Soft reflected aurora bands on water
        const auroraMirror = ctx.createRadialGradient(512, 360, 10, 512, 360, 260);
        auroraMirror.addColorStop(0, 'rgba(242, 139, 168, 0.24)');
        auroraMirror.addColorStop(0.5, 'rgba(130, 92, 230, 0.14)');
        auroraMirror.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = auroraMirror;
        ctx.fillRect(0, 0, 1024, 1024);

        // Luminous reflected starlight ripples on the lake
        for (let i = 0; i < 320; i++) {
          const rx = ((i * 7919) % 980) + 22;
          const ry = ((i * 4999) % 980) + 22;
          const alpha = 0.22 + ((i * 13) % 45) / 100;
          ctx.fillStyle =
            i % 3 === 0
              ? `rgba(244, 196, 100, ${alpha})`
              : `rgba(242, 139, 168, ${alpha})`;
          ctx.beginPath();
          ctx.ellipse(rx, ry, 7 + (i % 10), 1.8, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        const tex = new THREE.CanvasTexture(canvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        const geo = new THREE.CircleGeometry(46, 72);
        const mat = new THREE.MeshBasicMaterial({
          map: tex,
        });
        this.mesh = new THREE.Mesh(geo, mat);
        this.mesh.rotation.x = -Math.PI / 2;
        this.el.setObject3D('mesh', this.mesh);
      },
      remove() {
        if (this.mesh) {
          this.mesh.geometry.dispose();
          this.mesh.material.map?.dispose();
          this.mesh.material.dispose();
        }
      },
    });
  }

  // 2. Additive Three.js Firefly Stardust Field
  if (!AFRAME.components['stardust-field']) {
    AFRAME.registerComponent('stardust-field', {
      init() {
        const count = 420;
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);
        const gold = new THREE.Color('#F4C464');
        const rose = new THREE.Color('#F28BA8');
        const ivory = new THREE.Color('#FAF6F0');

        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2;
          const dist = 3.5 + Math.random() * 20;
          positions[i * 3] = Math.cos(angle) * dist;
          positions[i * 3 + 1] = 0.4 + Math.random() * 11;
          positions[i * 3 + 2] = Math.sin(angle) * dist;

          const c = i % 3 === 0 ? gold : i % 3 === 1 ? rose : ivory;
          colors[i * 3] = c.r;
          colors[i * 3 + 1] = c.g;
          colors[i * 3 + 2] = c.b;
        }

        // Soft circular glow sprite
        const sprite = document.createElement('canvas');
        sprite.width = 64;
        sprite.height = 64;
        const sctx = sprite.getContext('2d');
        const g = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        g.addColorStop(0, 'rgba(255,255,255,1)');
        g.addColorStop(0.35, 'rgba(255,235,190,0.65)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        sctx.fillStyle = g;
        sctx.fillRect(0, 0, 64, 64);

        const tex = new THREE.CanvasTexture(sprite);
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const mat = new THREE.PointsMaterial({
          size: 0.24,
          map: tex,
          vertexColors: true,
          transparent: true,
          opacity: 0.88,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });

        this.points = new THREE.Points(geo, mat);
        this.el.setObject3D('mesh', this.points);
      },
      tick(time) {
        if (this.points) {
          this.points.rotation.y = time * 0.000035;
        }
      },
      remove() {
        if (this.points) {
          this.points.geometry.dispose();
          this.points.material.map?.dispose();
          this.points.material.dispose();
        }
      },
    });
  }

  // 3. HD Canvas-Textured Glassmorphic Love-Note Card
  if (!AFRAME.components['love-card']) {
    AFRAME.registerComponent('love-card', {
      schema: {
        tag: { type: 'string', default: '' },
        title: { type: 'string', default: '' },
        body: { type: 'string', default: '' },
        width: { type: 'number', default: 3.7 },
        height: { type: 'number', default: 2.3 },
      },
      init() {
        const canvas = document.createElement('canvas');
        canvas.width = 1024;
        canvas.height = 640;
        const ctx = canvas.getContext('2d');

        // Frosted twilight glass background
        roundRectPath(ctx, 20, 20, 984, 600, 44);
        const bgGrad = ctx.createLinearGradient(20, 20, 1004, 620);
        bgGrad.addColorStop(0, 'rgba(28, 20, 64, 0.92)');
        bgGrad.addColorStop(1, 'rgba(13, 10, 34, 0.95)');
        ctx.fillStyle = bgGrad;
        ctx.fill();

        // Outer champagne gold border
        ctx.lineWidth = 5;
        const borderGrad = ctx.createLinearGradient(0, 0, 1024, 640);
        borderGrad.addColorStop(0, 'rgba(244, 196, 100, 0.85)');
        borderGrad.addColorStop(0.5, 'rgba(242, 139, 168, 0.65)');
        borderGrad.addColorStop(1, 'rgba(244, 196, 100, 0.85)');
        ctx.strokeStyle = borderGrad;
        ctx.stroke();

        // Inner hairline frame
        roundRectPath(ctx, 42, 42, 940, 556, 30);
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = 'rgba(255, 240, 210, 0.16)';
        ctx.stroke();

        // Tag pill
        ctx.fillStyle = '#F4C464';
        ctx.font = '700 26px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.data.tag.toUpperCase(), 512, 118);

        // Delicate diamond divider
        ctx.fillStyle = 'rgba(242, 139, 168, 0.85)';
        ctx.fillRect(420, 152, 184, 2);

        // Editorial serif title
        ctx.fillStyle = '#FAF6F0';
        ctx.font = '600 66px Georgia, serif';
        ctx.fillText(this.data.title, 512, 224);

        // Body message cleanly wrapped
        ctx.fillStyle = '#D8D2E8';
        ctx.font = '400 36px "Plus Jakarta Sans", system-ui, sans-serif';
        wrapCanvasText(ctx, this.data.body, 512, 405, 810, 52);

        const tex = new THREE.CanvasTexture(canvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        const geo = new THREE.PlaneGeometry(this.data.width, this.data.height);
        const mat = new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          side: THREE.DoubleSide,
        });
        this.mesh = new THREE.Mesh(geo, mat);
        this.el.setObject3D('mesh', this.mesh);
      },
      tick() {
        if (this._video && this._video.readyState >= 2 && this._paintFrame) {
          this._paintFrame(this._video, this._video.videoWidth, this._video.videoHeight);
        }
      },
      remove() {
        if (this._video) {
          this._video.pause();
          this._video.src = '';
          this._video = null;
        }
        if (this.mesh) {
          this.mesh.geometry.dispose();
          this.mesh.material.map?.dispose();
          this.mesh.material.dispose();
        }
      },
    });
  }

  // 3b. HD Canvas-Textured Floating Framed Photo Memory (Polaroid-style glass card)
  if (!AFRAME.components['memory-frame']) {
    AFRAME.registerComponent('memory-frame', {
      schema: {
        src: { type: 'string', default: '' },
        caption: { type: 'string', default: '' },
      },
      init() {
        const canvas = document.createElement('canvas');
        canvas.width = 768;
        canvas.height = 920;
        const ctx = canvas.getContext('2d');

        const tex = new THREE.CanvasTexture(canvas);
        tex.colorSpace = THREE.SRGBColorSpace;

        const paintFrame = (media, mw, mh) => {
          ctx.clearRect(0, 0, 768, 920);
          roundRectPath(ctx, 18, 18, 732, 884, 38);
          const bg = ctx.createLinearGradient(18, 18, 750, 902);
          bg.addColorStop(0, 'rgba(30, 21, 66, 0.94)');
          bg.addColorStop(1, 'rgba(15, 11, 36, 0.96)');
          ctx.fillStyle = bg;
          ctx.fill();

          ctx.lineWidth = 4;
          ctx.strokeStyle = 'rgba(244, 196, 100, 0.82)';
          ctx.stroke();

          // Exact 1:1 square photo/video viewport so zero pixels are cropped
          ctx.save();
          roundRectPath(ctx, 56, 56, 656, 656, 22);
          ctx.clip();
          if (media && mw > 0 && mh > 0) {
            const scale = Math.max(656 / mw, 656 / mh);
            const dw = mw * scale;
            const dh = mh * scale;
            ctx.drawImage(media, 56 + (656 - dw) / 2, 56 + (656 - dh) / 2, dw, dh);
          } else {
            const fallbackGrad = ctx.createLinearGradient(56, 56, 712, 712);
            fallbackGrad.addColorStop(0, '#362163');
            fallbackGrad.addColorStop(1, '#1A1138');
            ctx.fillStyle = fallbackGrad;
            ctx.fillRect(56, 56, 656, 656);
          }
          ctx.restore();

          // Subtle gold inner hairline around photo
          roundRectPath(ctx, 56, 56, 656, 656, 22);
          ctx.lineWidth = 2;
          ctx.strokeStyle = 'rgba(255, 240, 210, 0.3)';
          ctx.stroke();

          // Caption
          ctx.fillStyle = '#F4C464';
          ctx.font = '600 38px Georgia, serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(this.data.caption, 384, 804);

          tex.needsUpdate = true;
        };

        paintFrame(null, 0, 0);

        const isVideo = /\.(mp4|webm|mov)(\?.*)?$/i.test(this.data.src || '');
        if (this.data.src && isVideo) {
          const video = document.createElement('video');
          video.crossOrigin = 'anonymous';
          video.loop = true;
          video.muted = true;
          video.playsInline = true;
          video.autoplay = true;
          video.src = this.data.src;
          video.play().catch(() => {});
          this._video = video;
          this._paintFrame = paintFrame;
        } else if (this.data.src) {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => paintFrame(img, img.width, img.height);
          img.src = this.data.src;
        }

        const geo = new THREE.PlaneGeometry(2.35, 2.82);
        const mat = new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          side: THREE.DoubleSide,
        });
        this.mesh = new THREE.Mesh(geo, mat);
        this.el.setObject3D('mesh', this.mesh);
      },
      tick() {
        if (this._video && this._video.readyState >= 2 && this._paintFrame) {
          this._paintFrame(this._video, this._video.videoWidth, this._video.videoHeight);
        }
      },
      remove() {
        if (this._video) {
          this._video.pause();
          this._video.src = '';
          this._video = null;
        }
        if (this.mesh) {
          this.mesh.geometry.dispose();
          this.mesh.material.map?.dispose();
          this.mesh.material.dispose();
        }
      },
    });
  }

  // 4. HD Canvas Portal Label Banner
  if (!AFRAME.components['portal-banner']) {
    AFRAME.registerComponent('portal-banner', {
      schema: { text: { type: 'string', default: '' } },
      init() {
        const canvas = document.createElement('canvas');
        canvas.width = 1024;
        canvas.height = 192;
        const ctx = canvas.getContext('2d');

        roundRectPath(ctx, 24, 24, 976, 144, 72);
        ctx.fillStyle = 'rgba(20, 14, 46, 0.88)';
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(244, 196, 100, 0.9)';
        ctx.stroke();

        ctx.fillStyle = '#FFE4A3';
        ctx.font = '600 36px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.data.text, 512, 98);

        const tex = new THREE.CanvasTexture(canvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        const geo = new THREE.PlaneGeometry(4.2, 0.78);
        const mat = new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          side: THREE.DoubleSide,
        });
        this.mesh = new THREE.Mesh(geo, mat);
        this.el.setObject3D('mesh', this.mesh);
      },
      tick() {
        if (this._video && this._video.readyState >= 2 && this._paintFrame) {
          this._paintFrame(this._video, this._video.videoWidth, this._video.videoHeight);
        }
      },
      remove() {
        if (this._video) {
          this._video.pause();
          this._video.src = '';
          this._video = null;
        }
        if (this.mesh) {
          this.mesh.geometry.dispose();
          this.mesh.material.map?.dispose();
          this.mesh.material.dispose();
        }
      },
    });
  }

  // 5. Golden Star Portal Tap Handler
  if (!AFRAME.components['golden-star-portal']) {
    AFRAME.registerComponent('golden-star-portal', {
      init() {
        this.handleTrigger = (evt) => {
          evt.stopPropagation();
          if (typeof window.__triggerGoldenStarPortal === 'function') {
            window.__triggerGoldenStarPortal();
          }
        };
        this.el.addEventListener('click', this.handleTrigger);
      },
      remove() {
        this.el.removeEventListener('click', this.handleTrigger);
      },
    });
  }
}

registerVRComponents();

export default function Step4VRWorld({
  onUnlockPrayer,
  keepForeverMode,
  onReturnKeepForever,
}) {
  const [showCompassHint, setShowCompassHint] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const sceneRef = useRef(null);

  const lanterns = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => {
        const angle = (i / 22) * Math.PI * 2 + (i % 3) * 0.14;
        const dist = 5.2 + (i % 5) * 2.4;
        const x = (Math.cos(angle) * dist).toFixed(2);
        const z = (Math.sin(angle) * dist).toFixed(2);
        const startY = -0.8 + (i % 6) * 0.9;
        const endY = startY + 10.5;
        const dur = 12000 + (i % 5) * 2600;
        return {
          id: i,
          from: `${x} ${startY.toFixed(2)} ${z}`,
          to: `${x} ${endY.toFixed(2)} ${z}`,
          bodyColor: i % 3 === 0 ? '#F28BA8' : '#F4C464',
          dur,
        };
      }),
    []
  );

  useEffect(() => {
    const handlePortalHit = () => {
      if (isExiting) return;
      setIsExiting(true);
      audioManager.playUnlockSparkle();
      audioManager.fadeBirthdaySong(0, 2, true);
      window.setTimeout(() => {
        onUnlockPrayer();
      }, 450);
    };

    window.__triggerGoldenStarPortal = handlePortalHit;

    const hintTimer = window.setTimeout(() => {
      setShowCompassHint(true);
    }, 6500);

    return () => {
      window.__triggerGoldenStarPortal = null;
      window.clearTimeout(hintTimer);
      document.documentElement.classList.remove('a-fullscreen');
      document.body.classList.remove('a-body');
    };
  }, [isExiting, onUnlockPrayer]);

  const handleManualPortalFallback = () => {
    if (typeof window.__triggerGoldenStarPortal === 'function') {
      window.__triggerGoldenStarPortal();
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: isExiting ? 0 : 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      className="fixed inset-0 z-20 h-[100dvh] w-screen overflow-hidden bg-[#050311]"
    >
      {/* Top Floating Magic-Window HUD */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-30 flex flex-col items-center gap-2 px-4 pt-4 safe-top">
        <div className="glass-card pointer-events-auto flex max-w-md items-center gap-2.5 rounded-full px-4 py-2 text-xs text-[#FAF6F0]">
          <Compass className="h-4 w-4 shrink-0 text-[#F4C464]" />
          <span className="leading-snug">{BIRTHDAY_CONFIG.vrWorld.introToast}</span>
        </div>

        {showCompassHint && (
          <motion.button
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            type="button"
            onClick={handleManualPortalFallback}
            className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-[#F4C464]/55 bg-[#171133]/92 px-3.5 py-1.5 text-[11px] font-semibold text-[#F4C464] shadow-lg backdrop-blur-md"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Golden Star is behind &amp; above you — tap it (or tap here)</span>
          </motion.button>
        )}
      </div>

      {/* Bottom-left Keep Forever exit pill ONLY if replaying after completion */}
      {keepForeverMode && (
        <button
          type="button"
          onClick={onReturnKeepForever}
          className="fixed bottom-4 left-4 z-30 rounded-full border border-white/20 bg-[#120D29]/85 px-3.5 py-2 text-xs font-medium text-[#FAF6F0] backdrop-blur-md safe-bottom"
        >
          ← Back to Keep Forever
        </button>
      )}

      {/* Fullscreen 360° A-Frame WebVR Sanctuary */}
      <a-scene
        ref={sceneRef}
        embedded
        vr-mode-ui="enabled: true"
        cursor="rayOrigin: mouse; fuse: false"
        raycaster="objects: .clickable"
        fog="type: exponential; color: #0B071E; density: 0.022"
        renderer="antialias: true; colorManagement: true"
        style={{ width: '100%', height: '100%', display: 'block' }}
      >
        {/* Camera Rig with Gyroscope + Touch Drag */}
        <a-entity position="0 1.6 0">
          <a-camera
            look-controls="magicWindowTrackingEnabled: true; touchEnabled: true; mouseEnabled: true"
            wasd-controls="enabled: false"
          />
        </a-entity>

        {/* Procedural Twilight Aurora Sky Dome */}
        <a-entity aurora-sky="" />

        {/* Atmospheric Lighting */}
        <a-light type="ambient" color="#9E8DD8" intensity="0.7" />
        <a-light type="point" color="#F4C464" intensity="1.5" position="0 5.5 0" />
        <a-light type="point" color="#F28BA8" intensity="0.95" position="-5 3 4" />

        {/* Reflective Starlit Obsidian Lake Plane */}
        <a-entity starlit-lake="" position="0 0 0" />

        {/* Central Sanctuary Dais & Smooth Glowing Golden Rings under her feet */}
        <a-cylinder
          position="0 0.02 0"
          radius="3.2"
          segments-radial="72"
          height="0.06"
          color="#150F33"
          material="metalness: 0.55; roughness: 0.38"
        />
        <a-ring
          position="0 0.06 0"
          rotation="-90 0 0"
          radius-inner="3.17"
          radius-outer="3.24"
          segments-theta="96"
          color="#F4C464"
          material="shader: flat"
        />
        <a-ring
          position="0 0.055 0"
          rotation="-90 0 0"
          radius-inner="7.82"
          radius-outer="7.87"
          segments-theta="128"
          color="#F28BA8"
          material="shader: flat; opacity: 0.55; transparent: true"
        />

        {/* Orbiting Firefly Stardust Particles */}
        <a-entity stardust-field="" />

        {/* Multi-Part 3D Floating Sky Lanterns */}
        {lanterns.map((lantern) => (
          <a-entity
            key={lantern.id}
            animation={`property: position; from: ${lantern.from}; to: ${lantern.to}; dur: ${lantern.dur}; easing: linear; loop: true`}
          >
            {/* Paper lantern shade */}
            <a-cylinder
              radius="0.17"
              height="0.38"
              color={lantern.bodyColor}
              material={`emissive: ${lantern.bodyColor}; emissiveIntensity: 0.85; opacity: 0.88; transparent: true`}
            />
            {/* Top cap */}
            <a-cylinder
              position="0 0.2 0"
              radius="0.11"
              height="0.03"
              color="#2E1B2B"
            />
            {/* Inner glowing flame core */}
            <a-sphere
              position="0 -0.14 0"
              radius="0.065"
              color="#FFF9E6"
              material="shader: flat"
            />
          </a-entity>
        ))}

        {/* 4 HD Canvas-Textured Floating Love Notes in 360° Space */}
        {BIRTHDAY_CONFIG.vrWorld.messages.map((msg, idx) => (
          <a-entity
            key={msg.id}
            position={msg.position}
            rotation={msg.rotation}
            animation={`property: position; dir: alternate; dur: ${
              3600 + idx * 450
            }; easing: easeInOutSine; loop: true; to: ${msg.position
              .split(' ')
              .map((v, n) => (n === 1 ? (parseFloat(v) + 0.16).toFixed(2) : v))
              .join(' ')}`}
          >
            <a-entity
              love-card={`tag: ${msg.tag}; title: ${msg.title}; body: ${msg.body}`}
            />
          </a-entity>
        ))}

        {/* 3 Floating Framed Photo Memories in 360° Space */}
        {BIRTHDAY_CONFIG.vrWorld.memories.map((mem, idx) => (
          <a-entity
            key={mem.id}
            position={mem.position}
            rotation={mem.rotation}
            animation={`property: position; dir: alternate; dur: ${
              4200 + idx * 500
            }; easing: easeInOutSine; loop: true; to: ${mem.position
              .split(' ')
              .map((v, n) => (n === 1 ? (parseFloat(v) + 0.18).toFixed(2) : v))
              .join(' ')}`}
          >
            <a-entity memory-frame={`src: ${mem.src}; caption: ${mem.caption}`} />
          </a-entity>
        ))}

        {/* Centerpiece Celestial Astrolabe Golden Star Portal (open back-right sky, zero card overlap) */}
        <a-entity position="3.4 5.2 4.6" rotation="0 -142 0">
          {/* Generous invisible hitbox (depthWrite: false & colorWrite: false so it never clips the banner) */}
          <a-sphere
            class="clickable"
            golden-star-portal=""
            radius="1.4"
            material="opacity: 0.001; transparent: true; depthWrite: false; colorWrite: false"
          />

          {/* Outer Rotating Astrolabe Ring */}
          <a-torus
            radius="1.05"
            radius-tubular="0.025"
            color="#F4C464"
            material="emissive: #F4C464; emissiveIntensity: 1.1; metalness: 0.5; roughness: 0.2"
            animation="property: rotation; to: 360 180 0; dur: 11000; easing: linear; loop: true"
          />

          {/* Inner Counter-Rotating Rose-Gold Ring */}
          <a-torus
            radius="0.82"
            radius-tubular="0.02"
            color="#F28BA8"
            material="emissive: #F28BA8; emissiveIntensity: 1.0; opacity: 0.85; transparent: true; depthWrite: false"
            animation="property: rotation; to: -180 360 0; dur: 8500; easing: linear; loop: true"
          />

          {/* 8-Point Celestial Golden Star Core (two intersecting octahedrons) */}
          <a-entity animation="property: rotation; to: 0 360 360; dur: 7500; easing: linear; loop: true">
            <a-octahedron
              class="clickable"
              golden-star-portal=""
              radius="0.52"
              color="#FFE28A"
              material="emissive: #F4C464; emissiveIntensity: 1.45; metalness: 0.35; roughness: 0.15"
            />
            <a-octahedron
              class="clickable"
              golden-star-portal=""
              rotation="45 45 0"
              radius="0.46"
              color="#FFF4CC"
              material="emissive: #F4C464; emissiveIntensity: 1.25; opacity: 0.85; transparent: true"
            />
          </a-entity>

          {/* Soft Pulsing Aura (depthWrite: false so banner stays 100% unoccluded) */}
          <a-sphere
            radius="0.92"
            color="#F4C464"
            material="emissive: #F4C464; emissiveIntensity: 0.6; opacity: 0.14; transparent: true; depthWrite: false"
            animation="property: scale; from: 0.9 0.9 0.9; to: 1.25 1.25 1.25; dir: alternate; dur: 1600; loop: true; easing: easeInOutSine"
          />

          {/* HD Canvas Floating Label placed cleanly in front & below rings */}
          <a-entity
            position="0 -1.52 0.28"
            portal-banner={`text: ${BIRTHDAY_CONFIG.vrWorld.goldenStarHint}`}
          />
        </a-entity>
      </a-scene>
    </motion.section>
  );
}
