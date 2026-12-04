import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Gamepad2,
  Globe,
  Heart,
  HeartHandshake,
  Mic,
  Music,
  Sparkles,
} from 'lucide-react';
import { BIRTHDAY_CONFIG } from '../config/content';
import { audioManager } from '../utils/audioManager';

/**
 * Interactive Scratch-off / Tap-to-Reveal Promise Card.
 */
function ScratchPromiseCard({ promise, revealed, onReveal }) {
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const strokesRef = useRef(0);

  useEffect(() => {
    if (revealed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const drawFoil = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      canvas.width = rect.width;
      canvas.height = rect.height;

      const grad = ctx.createLinearGradient(0, 0, rect.width, rect.height);
      grad.addColorStop(0, '#D4A24C');
      grad.addColorStop(0.5, '#F5CF7A');
      grad.addColorStop(1, '#B88435');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, rect.width, rect.height);

      ctx.strokeStyle = 'rgba(255, 250, 230, 0.25)';
      ctx.lineWidth = 1;
      for (let i = -rect.height; i < rect.width + rect.height; i += 18) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + rect.height * 0.6, rect.height);
        ctx.stroke();
      }

      ctx.fillStyle = '#1E1428';
      ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        `${promise.tag} · Scratch or Tap to Reveal`,
        rect.width / 2,
        rect.height / 2
      );
    };

    drawFoil();
    window.addEventListener('resize', drawFoil);
    return () => window.removeEventListener('resize', drawFoil);
  }, [promise.tag, revealed]);

  const scratchAt = (clientX, clientY) => {
    if (revealed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const ctx = canvas.getContext('2d');
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();

    strokesRef.current += 1;
    if (strokesRef.current >= 14) {
      triggerReveal();
    }
  };

  const triggerReveal = () => {
    if (revealed) return;
    audioManager.playUnlockSparkle();
    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.7 },
      colors: ['#F4C464', '#F28BA8', '#FAF6F0'],
    });
    onReveal(promise.id);
  };

  return (
    <div className="glass-card relative overflow-hidden rounded-2xl p-4 text-left">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#F4C464]">
          {promise.tag}
        </span>
        {revealed && (
          <span className="rounded-full bg-[#F4C464]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#F4C464]">
            Unlocked
          </span>
        )}
      </div>
      <h3 className="mt-1 font-display text-xl font-semibold text-[#FAF6F0]">
        {promise.title}
      </h3>
      <p className="mt-1.5 text-xs leading-relaxed text-[#CFC9DE]">
        {promise.description}
      </p>

      {!revealed && (
        <div className="absolute inset-0 z-10">
          <canvas
            ref={canvasRef}
            onPointerDown={(e) => {
              isDrawingRef.current = true;
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (isDrawingRef.current) scratchAt(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              isDrawingRef.current = false;
            }}
            onPointerLeave={() => {
              isDrawingRef.current = false;
            }}
            className="h-full w-full touch-none cursor-pointer"
          />
          <button
            type="button"
            onClick={triggerReveal}
            aria-label={`Reveal ${promise.tag}`}
            className="absolute right-2.5 bottom-2.5 flex items-center gap-1 rounded-full bg-[#140F1F]/85 px-2.5 py-1 text-[10px] font-semibold text-[#FAF6F0] backdrop-blur-sm transition hover:bg-[#140F1F]"
          >
            <Eye className="h-3 w-3 text-[#F4C464]" />
            <span>Tap</span>
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * Interactive "27 Reasons I Love Matilda" Keepsake Card Deck.
 */
function ReasonsDeck() {
  const reasons = BIRTHDAY_CONFIG.finale.reasons27;
  const [index, setIndex] = useState(0);

  const prevReason = () => {
    audioManager.playChime();
    setIndex((i) => (i - 1 + reasons.length) % reasons.length);
  };

  const nextReason = () => {
    audioManager.playChime();
    setIndex((i) => (i + 1) % reasons.length);
  };

  return (
    <div className="glass-card rounded-3xl p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-xs font-bold tracking-[0.12em] uppercase text-[#F4C464]">
          <Heart className="h-4 w-4 text-[#F28BA8]" />
          <span>{BIRTHDAY_CONFIG.finale.reasonsHeading}</span>
        </h2>
        <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-bold text-[#FAF6F0]">
          {index + 1} / {reasons.length}
        </span>
      </div>

      <button
        type="button"
        onClick={nextReason}
        className="w-full rounded-2xl border border-[#F4C464]/20 bg-[#0D0A22]/70 p-4 text-center transition hover:border-[#F4C464]/45 active:scale-[0.99]"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="flex min-h-[76px] flex-col items-center justify-center"
          >
            <span className="text-[10px] font-bold tracking-[0.18em] uppercase text-[#F28BA8]">
              Reason #{index + 1}
            </span>
            <p className="mt-1.5 font-display text-xl leading-snug text-[#FAF6F0]">
              “{reasons[index]}”
            </p>
          </motion.div>
        </AnimatePresence>
      </button>

      <div className="mt-3 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={prevReason}
          aria-label="Previous reason"
          className="flex min-h-[40px] flex-1 items-center justify-center gap-1 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-[#CFC9DE] hover:border-[#F4C464]/40"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Previous</span>
        </button>
        <button
          type="button"
          onClick={nextReason}
          aria-label="Next reason"
          className="flex min-h-[40px] flex-1 items-center justify-center gap-1 rounded-xl border border-[#F4C464]/35 bg-[#F4C464]/15 px-3 py-2 text-xs font-semibold text-[#F4C464] hover:bg-[#F4C464]/25"
        >
          <span>Next Reason</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export default function Step6Finale({
  revealedPromises,
  onRevealPromise,
  onJumpToStep,
}) {
  const handleReplaySong = async () => {
    await audioManager.startBirthdaySong(0.75);
    onJumpToStep(3);
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="relative z-10 flex min-h-[100dvh] w-full flex-col items-center px-5 py-8 safe-top safe-bottom"
    >
      <div className="w-full max-w-md space-y-6">
        {/* Heartfelt Finale Header */}
        <div className="text-center">
          <div className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full border border-[#F4C464]/35 bg-[#161238]/85 px-4 py-1.5 text-[11px] font-semibold tracking-[0.15em] uppercase text-[#F4C464]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{BIRTHDAY_CONFIG.finale.eyebrow}</span>
          </div>

          <h1 className="font-display text-4xl leading-tight font-semibold text-[#FAF6F0]">
            {BIRTHDAY_CONFIG.finale.title}
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-[#CFC9DE]">
            {BIRTHDAY_CONFIG.finale.message}
          </p>
        </div>

        {/* 3 Interactive Scratch-off Promise Cards */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="flex items-center gap-2 text-xs font-bold tracking-[0.12em] uppercase text-[#F28BA8]">
              <HeartHandshake className="h-4 w-4" />
              <span>{BIRTHDAY_CONFIG.finale.promisesHeading}</span>
            </h2>
            <span className="text-[11px] text-[#9C94B8]">
              {revealedPromises.length}/{BIRTHDAY_CONFIG.finale.promises.length} revealed
            </span>
          </div>

          <p className="px-1 text-xs text-[#9C94B8]">
            {BIRTHDAY_CONFIG.finale.promisesHint}
          </p>

          <div className="space-y-3">
            {BIRTHDAY_CONFIG.finale.promises.map((promise) => (
              <ScratchPromiseCard
                key={promise.id}
                promise={promise}
                revealed={revealedPromises.includes(promise.id)}
                onReveal={onRevealPromise}
              />
            ))}
          </div>
        </div>

        {/* 27 Reasons I Love Matilda Deck */}
        <ReasonsDeck />

        {/* Keep Forever Replay Menu */}
        <div className="glass-card rounded-3xl p-5">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#F4C464]">
                Keep Forever Mode Unlocked
              </p>
              <h2 className="font-display text-xl font-semibold text-[#FAF6F0]">
                Revisit Any Moment Anytime
              </h2>
            </div>
            <Sparkles className="h-5 w-5 text-[#F4C464]" />
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onJumpToStep(4)}
              className="flex min-h-[48px] items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-3 text-left text-xs font-semibold text-[#FAF6F0] transition hover:border-[#F4C464]/45 hover:bg-white/[0.08] active:scale-[0.98]"
            >
              <Globe className="h-4 w-4 shrink-0 text-[#F4C464]" />
              <span>Replay the VR World</span>
            </button>

            <button
              type="button"
              onClick={handleReplaySong}
              className="flex min-h-[48px] items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-3 text-left text-xs font-semibold text-[#FAF6F0] transition hover:border-[#F4C464]/45 hover:bg-white/[0.08] active:scale-[0.98]"
            >
              <Music className="h-4 w-4 shrink-0 text-[#F28BA8]" />
              <span>Listen to the Birthday Song</span>
            </button>

            <button
              type="button"
              onClick={() => onJumpToStep(5)}
              className="flex min-h-[48px] items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-3 text-left text-xs font-semibold text-[#FAF6F0] transition hover:border-[#F4C464]/45 hover:bg-white/[0.08] active:scale-[0.98]"
            >
              <Mic className="h-4 w-4 shrink-0 text-[#F4C464]" />
              <span>Listen to My Prayer Voice Note</span>
            </button>

            <button
              type="button"
              onClick={() => onJumpToStep(2)}
              className="flex min-h-[48px] items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-3 text-left text-xs font-semibold text-[#FAF6F0] transition hover:border-[#F4C464]/45 hover:bg-white/[0.08] active:scale-[0.98]"
            >
              <Gamepad2 className="h-4 w-4 shrink-0 text-[#F28BA8]" />
              <span>Replay the Funny Mind Game</span>
            </button>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
