import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Flame, Mic, MicOff, Sparkles, Volume2 } from 'lucide-react';
import { BIRTHDAY_CONFIG } from '../config/content';
import { audioManager } from '../utils/audioManager';

export default function Step3Celebration({
  onEnterWorld,
  keepForeverMode,
  onReturnKeepForever,
}) {
  const candleCount = BIRTHDAY_CONFIG.celebration.candleCount;
  const [litCandles, setLitCandles] = useState(() =>
    Array.from({ length: candleCount }, () => true)
  );
  const [smokeKeys, setSmokeKeys] = useState(() =>
    Array.from({ length: candleCount }, () => 0)
  );
  const [songActive, setSongActive] = useState(audioManager.songPlaying);

  // Mic breath detection state
  const [micActive, setMicActive] = useState(false);
  const [breathLevel, setBreathLevel] = useState(0);
  const [micDenied, setMicDenied] = useState(false);
  const micStreamRef = useRef(null);
  const micRafRef = useRef(null);
  const micCtxRef = useRef(null);
  const lastBlowTimeRef = useRef(0);

  const remaining = litCandles.filter(Boolean).length;
  const allOut = remaining === 0;

  const stopMicSensor = useCallback(() => {
    if (micRafRef.current) {
      window.cancelAnimationFrame(micRafRef.current);
      micRafRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    if (micCtxRef.current) {
      micCtxRef.current.close().catch(() => {});
      micCtxRef.current = null;
    }
    setMicActive(false);
    setBreathLevel(0);
  }, []);

  useEffect(() => {
    setSongActive(audioManager.songPlaying);
    return () => stopMicSensor();
  }, [stopMicSensor]);

  useEffect(() => {
    if (allOut) stopMicSensor();
  }, [allOut, stopMicSensor]);

  const ensureSongStarted = async () => {
    if (!audioManager.songPlaying) {
      await audioManager.startBirthdaySong(0.75);
      setSongActive(true);
    }
  };

  const extinguishCandle = useCallback(async (idx) => {
    if (!audioManager.songPlaying) {
      await audioManager.startBirthdaySong(0.75);
      setSongActive(true);
    }

    setLitCandles((prev) => {
      if (!prev[idx]) return prev;
      audioManager.playCandleBlow();
      const next = [...prev];
      next[idx] = false;

      if (next.every((lit) => !lit)) {
        window.setTimeout(() => {
          audioManager.playUnlockSparkle();
          confetti({
            particleCount: 85,
            spread: 85,
            origin: { y: 0.55 },
            colors: ['#F4C464', '#F28BA8', '#FAF6F0'],
          });
        }, 220);
      }
      return next;
    });

    setSmokeKeys((prev) => {
      const next = [...prev];
      next[idx] += 1;
      return next;
    });
  }, []);

  const blowNextLitCandle = useCallback(() => {
    setLitCandles((prev) => {
      const nextIdx = prev.findIndex(Boolean);
      if (nextIdx === -1) return prev;
      audioManager.playCandleBlow();
      const next = [...prev];
      next[nextIdx] = false;

      setSmokeKeys((sk) => {
        const copy = [...sk];
        copy[nextIdx] += 1;
        return copy;
      });

      if (next.every((lit) => !lit)) {
        window.setTimeout(() => {
          audioManager.playUnlockSparkle();
          confetti({
            particleCount: 85,
            spread: 85,
            origin: { y: 0.55 },
            colors: ['#F4C464', '#F28BA8', '#FAF6F0'],
          });
        }, 220);
      }
      return next;
    });
  }, []);

  const toggleMicSensor = async () => {
    await ensureSongStarted();
    if (micActive) {
      stopMicSensor();
      return;
    }

    setMicDenied(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      micStreamRef.current = stream;
      micCtxRef.current = ctx;
      setMicActive(true);

      const data = new Uint8Array(analyser.frequencyBinCount);
      const monitor = () => {
        analyser.getByteTimeDomainData(data);
        let peak = 0;
        for (let i = 0; i < data.length; i++) {
          const val = Math.abs(data[i] - 128) / 128;
          if (val > peak) peak = val;
        }
        const pct = Math.min(100, Math.round(peak * 180));
        setBreathLevel(pct);

        const now = performance.now();
        if (peak > 0.24 && now - lastBlowTimeRef.current > 620) {
          lastBlowTimeRef.current = now;
          blowNextLitCandle();
        }
        micRafRef.current = window.requestAnimationFrame(monitor);
      };

      micRafRef.current = window.requestAnimationFrame(monitor);
    } catch {
      setMicDenied(true);
      stopMicSensor();
    }
  };

  const handleEnterVRClick = async () => {
    stopMicSensor();
    await ensureSongStarted();

    try {
      if (
        typeof DeviceOrientationEvent !== 'undefined' &&
        typeof DeviceOrientationEvent.requestPermission === 'function'
      ) {
        await DeviceOrientationEvent.requestPermission();
      }
    } catch {
      // Touch-drag fallback remains active
    }

    onEnterWorld();
  };

  return (
    <motion.section
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.02 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="relative z-10 flex min-h-[100dvh] w-full flex-col items-center justify-between px-5 py-7 safe-top safe-bottom"
    >
      {/* Top Celebration Badge */}
      <div className="flex w-full max-w-md items-center justify-between">
        <div className="flex items-center gap-2 rounded-full border border-[#F4C464]/30 bg-[#161238]/80 px-3.5 py-1.5 text-xs font-semibold tracking-wider uppercase text-[#F4C464]">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Happy 27th, {BIRTHDAY_CONFIG.recipientName}</span>
        </div>

        <button
          type="button"
          onClick={ensureSongStarted}
          className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-[#FAF6F0] transition hover:border-[#F4C464]/45"
        >
          <Volume2
            className={`h-3.5 w-3.5 ${
              songActive ? 'text-[#F4C464]' : 'text-[#CFC9DE]'
            }`}
          />
          <span>{songActive ? 'Song Playing' : 'Play Song'}</span>
        </button>
      </div>

      {/* Center Artisanal Cake Experience */}
      <div className="my-auto flex w-full max-w-md flex-col items-center py-4 text-center">
        <h1 className="font-display text-4xl font-semibold text-[#FAF6F0]">
          {allOut ? 'Wish Sealed in the Stars' : BIRTHDAY_CONFIG.celebration.title}
        </h1>
        <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#CFC9DE]">
          {allOut
            ? 'Every candle is out. Step inside the starry world I made for you.'
            : BIRTHDAY_CONFIG.celebration.subtitle}
        </p>

        {/* Artisanal Two-Tier Birthday Cake */}
        <div className="relative mt-8 mb-5 flex w-full max-w-[320px] flex-col items-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 h-48 w-68 rounded-full blur-3xl transition-opacity duration-700"
            style={{
              opacity: allOut ? 0.16 : 0.85,
              background:
                'radial-gradient(circle, rgba(244,196,100,0.45) 0%, rgba(242,139,168,0.20) 60%, transparent 100%)',
            }}
          />

          {/* Interactive Candles — strictly inside Tier 1 flat top */}
          <div className="relative z-20 -mb-[2px] flex w-52 items-end justify-between px-1">
            {litCandles.map((isLit, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => extinguishCandle(idx)}
                aria-label={
                  isLit ? `Blow out candle ${idx + 1}` : `Candle ${idx + 1} out`
                }
                className="group relative flex min-h-[78px] w-9 flex-col items-center justify-end focus:outline-none"
              >
                {!isLit && smokeKeys[idx] > 0 && (
                  <span
                    key={smokeKeys[idx]}
                    className="animate-smoke pointer-events-none absolute top-1 left-1/2 h-5 w-5 rounded-full bg-[#FAF6F0]/50 blur-[3px]"
                  />
                )}

                {isLit ? (
                  <span className="animate-flame pointer-events-none absolute top-0 left-1/2 flex flex-col items-center">
                    <span className="h-7 w-4 rounded-full bg-gradient-to-t from-[#FF9F43] via-[#FFD86F] to-[#FFF9E6] shadow-[0_0_20px_rgba(255,212,102,0.95)]" />
                    <span className="-mt-3.5 h-3 w-1.5 rounded-full bg-[#FFFDF7]" />
                  </span>
                ) : (
                  <span className="pointer-events-none absolute top-5 left-1/2 h-2 w-0.5 -translate-x-1/2 rounded-full bg-[#7E769B]" />
                )}

                <span className="h-2 w-0.5 bg-[#2A1E3D]" />

                <span
                  className={`h-12 w-3.5 rounded-t-md border border-white/25 shadow-inner transition-transform group-active:scale-95 ${
                    idx % 2 === 0
                      ? 'bg-gradient-to-b from-[#FAF6F0] via-[#F28BA8] to-[#C85A7B]'
                      : 'bg-gradient-to-b from-[#FFF4D6] via-[#F4C464] to-[#BD8829]'
                  }`}
                />
              </button>
            ))}
          </div>

          {/* Tier 1 */}
          <div className="relative z-10 h-16 w-64 rounded-t-3xl border border-[#F4C464]/40 bg-gradient-to-b from-[#45286E] via-[#311B52] to-[#23123D] shadow-[inset_0_2px_10px_rgba(255,255,255,0.12)]">
            <div className="flex justify-between px-2.5">
              {Array.from({ length: 8 }).map((_, i) => (
                <span
                  key={i}
                  className="rounded-b-full bg-gradient-to-b from-[#F9B4C7] to-[#E57998] shadow-sm"
                  style={{
                    width: '22px',
                    height: i % 2 === 0 ? '17px' : '11px',
                  }}
                />
              ))}
            </div>
            <div className="mt-1 text-center font-display text-xl font-bold tracking-widest text-[#F4C464] drop-shadow">
              {BIRTHDAY_CONFIG.age}
            </div>
          </div>

          {/* Tier 2 */}
          <div className="relative z-10 -mt-1 h-18 w-76 rounded-t-2xl rounded-b-xl border border-[#F4C464]/35 bg-gradient-to-b from-[#341E57] via-[#241340] to-[#170B2C] shadow-2xl">
            <div className="h-2.5 w-full rounded-t-2xl bg-gradient-to-r from-[#F4C464]/85 via-[#F28BA8]/85 to-[#F4C464]/85" />
            <div className="mt-2 flex justify-center gap-3">
              {Array.from({ length: 9 }).map((_, i) => (
                <span
                  key={i}
                  className="h-1.5 w-1.5 rounded-full bg-[#F4C464]/80"
                />
              ))}
            </div>
            <div className="mt-2 flex items-center justify-center gap-2.5 text-[11px] font-semibold tracking-[0.22em] uppercase text-[#FAF6F0]/85">
              <span className="text-[#F4C464]">✦</span>
              <span>{BIRTHDAY_CONFIG.recipientFullName}</span>
              <span className="text-[#F4C464]">✦</span>
            </div>
          </div>

          <div className="h-3 w-80 rounded-full bg-gradient-to-r from-[#7F5E21] via-[#F9D985] to-[#7F5E21] shadow-[0_8px_24px_rgba(0,0,0,0.68)]" />
          <div className="h-4 w-24 rounded-b-xl bg-gradient-to-b from-[#C89B41] to-[#6E501A]" />
        </div>

        {/* Remaining Flames + Mic Breath Detector */}
        {!allOut && (
          <div className="flex flex-col items-center gap-2.5">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/[0.06] px-4 py-1.5 text-xs font-medium text-[#F4C464] ring-1 ring-white/15">
              <Flame className="h-3.5 w-3.5" />
              <span>
                {remaining} {remaining === 1 ? 'candle' : 'candles'} glowing
              </span>
            </div>

            <button
              type="button"
              onClick={toggleMicSensor}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                micActive
                  ? 'border-[#F28BA8]/60 bg-[#F28BA8]/20 text-[#FAF6F0]'
                  : 'border-[#F4C464]/35 bg-[#19133C]/80 text-[#F4C464] hover:bg-[#231B52]'
              }`}
            >
              {micActive ? (
                <>
                  <MicOff className="h-3.5 w-3.5 text-[#F28BA8]" />
                  <span>Blow Toward Your Mic... ({breathLevel}%)</span>
                </>
              ) : (
                <>
                  <Mic className="h-3.5 w-3.5" />
                  <span>Use Mic to Blow Out Candles</span>
                </>
              )}
            </button>

            {micDenied && (
              <p className="text-[11px] text-[#CFC9DE]">
                Mic unavailable — tap each candle flame directly to blow it out!
              </p>
            )}
          </div>
        )}
      </div>

      {/* Bottom Reveal CTA */}
      <div className="w-full max-w-md space-y-2.5 text-center">
        {allOut ? (
          <motion.button
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            type="button"
            onClick={handleEnterVRClick}
            className="flex min-h-[54px] w-full items-center justify-center rounded-2xl bg-gradient-to-r from-[#F4C464] via-[#FFE099] to-[#F28BA8] px-6 py-3.5 text-base font-bold text-[#140E1F] shadow-[0_12px_36px_rgba(244,196,100,0.38)] transition hover:brightness-105 active:scale-[0.98]"
          >
            {BIRTHDAY_CONFIG.celebration.enterWorldButton}
          </motion.button>
        ) : (
          <p className="text-[11px] text-[#9C94B8]">
            Step 3 of 6 · Blow out all candles to enter your 360° night sky
          </p>
        )}

        {keepForeverMode && (
          <button
            type="button"
            onClick={onReturnKeepForever}
            className="block w-full pt-1 text-xs font-medium text-[#CFC9DE] underline underline-offset-4 hover:text-[#F4C464]"
          >
            Back to Keep Forever Menu
          </button>
        )}
      </div>
    </motion.section>
  );
}
