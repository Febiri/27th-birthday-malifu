import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Lock, RotateCcw, Sparkles } from 'lucide-react';
import { BIRTHDAY_CONFIG } from '../config/content';
import { audioManager } from '../utils/audioManager';

export default function Step2MindGame({ onUnlockCelebration, keepForeverMode, onReturnKeepForever }) {
  const questions = BIRTHDAY_CONFIG.questions;
  const [questionIndex, setQuestionIndex] = useState(0);
  const [shakeKey, setShakeKey] = useState(0);
  const [wrongModalMessage, setWrongModalMessage] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(null);

  const currentQuestion = questions[questionIndex];
  const total = questions.length;

  const fireCelebrationConfetti = () => {
    confetti({
      particleCount: 95,
      spread: 75,
      origin: { y: 0.62 },
      colors: ['#F4C464', '#F28BA8', '#FAF6F0', '#A78BFA'],
    });
    window.setTimeout(() => {
      confetti({
        particleCount: 55,
        angle: 60,
        spread: 55,
        origin: { x: 0.1, y: 0.7 },
        colors: ['#F4C464', '#F28BA8', '#FAF6F0'],
      });
      confetti({
        particleCount: 55,
        angle: 120,
        spread: 55,
        origin: { x: 0.9, y: 0.7 },
        colors: ['#F4C464', '#F28BA8', '#FAF6F0'],
      });
    }, 240);
  };

  const handleOptionTap = (optionIdx) => {
    if (wrongModalMessage) return;
    setSelectedIndex(optionIdx);

    if (optionIdx === currentQuestion.correctIndex) {
      audioManager.playChime();

      if (questionIndex + 1 < total) {
        window.setTimeout(() => {
          setSelectedIndex(null);
          setQuestionIndex((prev) => prev + 1);
        }, 260);
      } else {
        // Final question answered correctly inside direct user tap gesture:
        // triggers confetti burst + starts Birthday Song immediately!
        fireCelebrationConfetti();
        audioManager.startBirthdaySong(0.75);
        window.setTimeout(() => {
          onUnlockCelebration();
        }, 320);
      }
    } else {
      audioManager.playWrongBuzz();
      setShakeKey((k) => k + 1);
      window.setTimeout(() => {
        setWrongModalMessage(currentQuestion.wrongMessage);
      }, 240);
    }
  };

  const handleResetToFirst = () => {
    setWrongModalMessage(null);
    setSelectedIndex(null);
    setQuestionIndex(0);
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="relative z-10 flex min-h-[100dvh] w-full flex-col items-center justify-between px-5 py-7 safe-top safe-bottom"
    >
      {/* Top Progress Header */}
      <div className="flex w-full max-w-md flex-col items-center gap-3">
        <div className="flex w-full items-center justify-between">
          <div className="flex items-center gap-2 rounded-full border border-[#F4C464]/25 bg-[#161238]/75 px-3.5 py-1 text-xs font-semibold tracking-wider uppercase text-[#F4C464]">
            <Lock className="h-3.5 w-3.5" />
            <span>Security Check</span>
          </div>
          <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-[#FAF6F0]">
            {questionIndex + 1} / {total}
          </span>
        </div>

        {/* Segmented Progress Bar */}
        <div className="grid w-full grid-cols-4 gap-2">
          {questions.map((q, idx) => {
            const isDone = idx < questionIndex;
            const isCurrent = idx === questionIndex;
            return (
              <div
                key={q.id}
                className="h-1.5 overflow-hidden rounded-full bg-white/10"
              >
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isDone
                      ? 'w-full bg-[#F4C464]'
                      : isCurrent
                      ? 'w-full bg-gradient-to-r from-[#F4C464] to-[#F28BA8]'
                      : 'w-0'
                  }`}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Question Card with Shake on Wrong */}
      <div className="my-auto w-full max-w-md py-6">
        <motion.div
          key={`${questionIndex}-${shakeKey}`}
          animate={
            shakeKey > 0
              ? { x: [0, -10, 10, -8, 8, -4, 4, 0] }
              : { x: 0 }
          }
          transition={{ duration: 0.42 }}
          className="glass-card rounded-3xl p-6"
        >
          <div className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[#F28BA8]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Question {questionIndex + 1} of {total}</span>
          </div>

          <h2 className="font-display text-2xl font-semibold leading-snug text-[#FAF6F0] sm:text-3xl">
            {currentQuestion.question}
          </h2>

          <p className="mt-2 text-xs text-[#958EB0]">
            Careful: one wrong answer sends you right back to Question 1.
          </p>

          <div className="mt-5 space-y-3">
            {currentQuestion.options.map((option, idx) => {
              const isPicked = selectedIndex === idx;
              const isCorrect = idx === currentQuestion.correctIndex;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => handleOptionTap(idx)}
                  className={`flex min-h-[52px] w-full items-center justify-between rounded-2xl border px-4 py-3 text-left text-sm font-medium transition active:scale-[0.98] ${
                    isPicked && isCorrect
                      ? 'border-[#F4C464] bg-[#F4C464]/20 text-[#FAF6F0]'
                      : isPicked && !isCorrect
                      ? 'border-[#F28BA8] bg-[#F28BA8]/20 text-[#FAF6F0]'
                      : 'border-white/10 bg-white/[0.04] text-[#FAF6F0] hover:border-[#F4C464]/45 hover:bg-white/[0.08]'
                  }`}
                >
                  <span className="pr-3 leading-snug">{option}</span>
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/15 text-xs text-[#C8C2D8]">
                    {String.fromCharCode(65 + idx)}
                  </span>
                </button>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Footer note (or Return button ONLY if replaying from Keep Forever) */}
      <div className="w-full max-w-md text-center">
        {keepForeverMode ? (
          <button
            type="button"
            onClick={onReturnKeepForever}
            className="text-xs font-medium text-[#C8C2D8] underline underline-offset-4 hover:text-[#F4C464]"
          >
            Back to Keep Forever Menu
          </button>
        ) : (
          <p className="text-[11px] text-[#958EB0]">
            Step 2 of 6 · Answer all {total} in a row to unlock your surprise
          </p>
        )}
      </div>

      {/* Teasing Reset Modal */}
      <AnimatePresence>
        {wrongModalMessage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-5 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              className="glass-card w-full max-w-sm rounded-3xl border-[#F28BA8]/40 p-6 text-center"
            >
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#F28BA8]/20 text-[#F28BA8]">
                <RotateCcw className="h-6 w-6" />
              </div>
              <h3 className="font-display text-2xl font-semibold text-[#FAF6F0]">
                Trap Triggered!
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#C8C2D8]">
                {wrongModalMessage}
              </p>
              <button
                type="button"
                onClick={handleResetToFirst}
                className="mt-5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#F28BA8] to-[#F4C464] px-4 py-3 text-sm font-bold text-[#140F1F] transition active:scale-[0.98]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Restart from Question 1</span>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
