import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Pause, Play, Sparkles } from 'lucide-react';
import { BIRTHDAY_CONFIG } from '../config/content';
import { audioManager } from '../utils/audioManager';

function formatTime(secs) {
  if (!Number.isFinite(secs) || secs < 0) return '0:00';
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function Step5AudioPrayer({
  onUnlockFinale,
  keepForeverMode,
  onReturnKeepForever,
}) {
  const canvasRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [hasFinished, setHasFinished] = useState(false);

  const blessings = BIRTHDAY_CONFIG.prayer.blessings;

  useEffect(() => {
    audioManager.fadeBirthdaySong(0, 2, true);
    audioManager.initPrayerPlayer();

    const unsubTime = audioManager.onPrayerTime((curr, dur) => {
      setCurrentTime(curr);
      if (dur > 0) setDuration(dur);
    });

    const unsubEnd = audioManager.onPrayerEnded(() => {
      setIsPlaying(false);
      setHasFinished(true);
      audioManager.playUnlockSparkle();
    });

    return () => {
      unsubTime();
      unsubEnd();
      audioManager.pausePrayer();
    };
  }, []);

  // Real-Time Golden Ribbon & Glow Audio Visualizer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId = null;
    let phase = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const analyser = audioManager.prayerAnalyser;
    const freqData = analyser ? new Uint8Array(analyser.frequencyBinCount) : null;

    const renderFrame = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const midY = height / 2;

      ctx.clearRect(0, 0, width, height);

      let energy = 0.08;
      if (isPlaying && analyser && freqData) {
        analyser.getByteFrequencyData(freqData);
        let sum = 0;
        for (let i = 0; i < freqData.length; i++) sum += freqData[i];
        const avg = sum / freqData.length / 255;
        energy = Math.max(0.18, Math.min(1, avg * 2.0 + 0.14));
      }

      phase += isPlaying ? 0.055 : 0.018;

      const layers = [
        {
          amp: 30 * energy,
          freq: 0.022,
          speed: 1,
          color: 'rgba(244, 196, 100, 0.92)',
          width: 2.5,
        },
        {
          amp: 21 * energy,
          freq: 0.032,
          speed: 1.4,
          color: 'rgba(242, 139, 168, 0.65)',
          width: 1.8,
        },
        {
          amp: 13 * energy,
          freq: 0.045,
          speed: 0.75,
          color: 'rgba(255, 240, 200, 0.42)',
          width: 1.2,
        },
      ];

      layers.forEach((layer) => {
        ctx.beginPath();
        ctx.lineWidth = layer.width;
        ctx.strokeStyle = layer.color;
        ctx.shadowColor = 'rgba(244, 196, 100, 0.45)';
        ctx.shadowBlur = isPlaying ? 12 : 4;

        for (let x = 0; x <= width; x += 3) {
          const envelope = Math.sin((x / width) * Math.PI);
          const binVal =
            isPlaying && freqData
              ? (freqData[Math.floor((x / width) * (freqData.length * 0.6))] ||
                  0) / 255
              : 0;
          const y =
            midY +
            Math.sin(x * layer.freq + phase * layer.speed) *
              (layer.amp + binVal * 18) *
              envelope;

          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [isPlaying]);

  const handleTogglePlay = async () => {
    const result = await audioManager.togglePrayerPlayback();
    setIsPlaying(result.playing);
  };

  const handleSeek = (e) => {
    if (!duration) return;
    const next = Number(e.target.value);
    setCurrentTime(next);
    audioManager.seekPrayer(next);
  };

  const progressPct =
    duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  const activeBlessingIdx =
    duration > 0
      ? Math.min(
          blessings.length - 1,
          Math.floor((currentTime / duration) * blessings.length)
        )
      : Math.floor(currentTime / 4) % blessings.length;

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.55, ease: 'easeOut' }}
      className="relative z-10 flex min-h-[100dvh] w-full flex-col items-center justify-between px-5 py-7 safe-top safe-bottom"
    >
      {/* Top Candlelit Pill */}
      <div className="flex items-center gap-2 rounded-full border border-[#F4C464]/30 bg-[#271419]/85 px-4 py-1.5 text-xs font-medium tracking-[0.14em] uppercase text-[#F4C464]">
        <Heart className="h-3.5 w-3.5 text-[#F28BA8]" />
        <span>{BIRTHDAY_CONFIG.prayer.eyebrow}</span>
      </div>

      {/* Main Prayer Player Card */}
      <div className="my-auto w-full max-w-md py-5">
        <div className="candlelit-card rounded-3xl p-6 text-center">
          <h1 className="font-display text-3xl font-semibold leading-tight text-[#FAF6F0] sm:text-4xl">
            {BIRTHDAY_CONFIG.prayer.title}
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#D8C7C4]">
            {BIRTHDAY_CONFIG.prayer.subtitle}
          </p>

          {/* Timed Spoken Blessing Caption */}
          <div className="mt-4 flex min-h-[44px] items-center justify-center px-2">
            <AnimatePresence mode="wait">
              <motion.p
                key={activeBlessingIdx}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.45 }}
                className="font-display text-lg italic leading-snug text-[#FFE29A]"
              >
                “{blessings[activeBlessingIdx]}”
              </motion.p>
            </AnimatePresence>
          </div>

          {/* Real-Time Canvas Audio Visualizer */}
          <div className="relative mt-4 overflow-hidden rounded-2xl border border-[#F4C464]/20 bg-[#11080C]/85 px-3 py-4">
            <canvas
              ref={canvasRef}
              className="h-28 w-full"
              aria-label="Real-time golden audio visualizer"
            />
            <div className="mt-1 flex items-center justify-between px-1 text-[11px] font-medium text-[#C9A89C]">
              <span>{formatTime(currentTime)}</span>
              <span className="text-[#F4C464]">
                {isPlaying
                  ? 'Listening...'
                  : hasFinished
                  ? 'Prayer Complete'
                  : 'Ready'}
              </span>
              <span>{duration > 0 ? formatTime(duration) : '--:--'}</span>
            </div>

            <input
              type="range"
              min={0}
              max={duration || 100}
              step={0.1}
              value={duration ? currentTime : 0}
              onChange={handleSeek}
              aria-label="Seek prayer audio"
              className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-[#F4C464]"
              style={{
                background: `linear-gradient(to right, #F4C464 ${progressPct}%, rgba(255,255,255,0.12) ${progressPct}%)`,
              }}
            />
          </div>

          {/* Play / Pause Button */}
          <button
            type="button"
            onClick={handleTogglePlay}
            className="mt-5 flex min-h-[54px] w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-[#F4C464] via-[#FFD88A] to-[#F28BA8] px-5 py-3.5 text-sm font-bold text-[#1A0D12] shadow-[0_10px_32px_rgba(244,196,100,0.3)] transition hover:brightness-105 active:scale-[0.98]"
          >
            {isPlaying ? (
              <>
                <Pause className="h-5 w-5 fill-current" />
                <span>Pause Prayer</span>
              </>
            ) : (
              <>
                <Play className="h-5 w-5 fill-current" />
                <span>{BIRTHDAY_CONFIG.prayer.playButtonLabel}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Bottom Unlock CTA */}
      <div className="w-full max-w-md space-y-2.5 text-center">
        {hasFinished || keepForeverMode ? (
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            type="button"
            onClick={keepForeverMode ? onReturnKeepForever : onUnlockFinale}
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl border border-[#F4C464]/50 bg-[#F4C464]/15 px-5 py-3 text-sm font-semibold text-[#F4C464] transition hover:bg-[#F4C464]/25 active:scale-[0.98]"
          >
            <Sparkles className="h-4 w-4" />
            <span>
              {keepForeverMode
                ? 'Back to Keep Forever Menu'
                : BIRTHDAY_CONFIG.prayer.unlockButtonLabel}
            </span>
          </motion.button>
        ) : (
          <p className="text-[11px] text-[#B89CA0]">
            Step 5 of 6 · Listen to the prayer to unlock your final keepsake
          </p>
        )}
      </div>
    </motion.section>
  );
}
