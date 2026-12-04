import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Download, PlusSquare, Share, Sparkles } from 'lucide-react';
import { BIRTHDAY_CONFIG } from '../config/content';
import { audioManager } from '../utils/audioManager';

export default function Step1Welcome({ onUnlockNext }) {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [installDismissed, setInstallDismissed] = useState(false);
  const [installedNow, setInstalledNow] = useState(false);

  const isStandalone =
    typeof window !== 'undefined' &&
    (window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true);

  const isIOS =
    typeof navigator !== 'undefined' &&
    /iPad|iPhone|iPod/.test(navigator.userAgent) &&
    !window.MSStream;

  useEffect(() => {
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const handleAppInstalled = () => {
      setInstalledNow(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstalledNow(true);
    }
    setDeferredPrompt(null);
  };

  const handleEnter = () => {
    audioManager.ensureContext();
    audioManager.playUnlockSparkle();
    onUnlockNext();
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="relative z-10 flex min-h-[100dvh] w-full flex-col items-center justify-between px-5 py-8 safe-top safe-bottom"
    >
      {/* Top Personalized Eyebrow */}
      <div className="flex items-center gap-2 rounded-full border border-[#F4C464]/30 bg-[#161238]/80 px-4 py-1.5 text-[11px] font-semibold tracking-[0.16em] uppercase text-[#F4C464] shadow-sm">
        <Sparkles className="h-3.5 w-3.5" />
        <span>{BIRTHDAY_CONFIG.welcome.eyebrow}</span>
      </div>

      {/* Main Hero */}
      <div className="my-auto flex w-full max-w-md flex-col items-center py-6 text-center">
        {/* Luxury Orbiting Portrait / Monogram Crest */}
        <div className="relative mb-7 flex items-center justify-center">
          {/* Outer subtle rotating dashed ring */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
            className="absolute h-36 w-36 rounded-full border border-dashed border-[#F4C464]/30"
          />

          <motion.div
            animate={{
              boxShadow: [
                '0 0 30px rgba(244,196,100,0.24)',
                '0 0 54px rgba(242,139,168,0.36)',
                '0 0 30px rgba(244,196,100,0.24)',
              ],
            }}
            transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
            className="relative flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-2 border-[#F4C464]/65 bg-gradient-to-br from-[#261C5A] via-[#140F33] to-[#2F1636]"
          >
            <img
              src="/icons/icon-192.png"
              alt={BIRTHDAY_CONFIG.recipientFullName}
              className="h-full w-full object-cover"
            />
          </motion.div>

          {/* Gold 27 Medallion */}
          <span className="absolute -top-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full border border-[#FFE29A] bg-gradient-to-br from-[#F4C464] to-[#C88E28] font-display text-base font-bold text-[#140E1F] shadow-lg">
            {BIRTHDAY_CONFIG.age}
          </span>

          <span className="absolute -bottom-3 rounded-full border border-[#F4C464]/45 bg-[#191338] px-3.5 py-0.5 text-[11px] font-semibold tracking-[0.14em] uppercase text-[#FAF6F0] shadow-md">
            {BIRTHDAY_CONFIG.recipientFullName}
          </span>
        </div>

        <h1 className="font-display text-4xl leading-[1.1] font-semibold text-[#FAF6F0] sm:text-5xl">
          {BIRTHDAY_CONFIG.welcome.title}
        </h1>

        <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#CFC9DE] sm:text-base">
          {BIRTHDAY_CONFIG.welcome.subtitle}
        </p>

        {/* Smart PWA Install Gatekeeper */}
        {!isStandalone && !installDismissed && (
          <div className="glass-card mt-6 w-full rounded-2xl p-4 text-left">
            {installedNow ? (
              <div className="flex items-center gap-3 text-sm text-[#FAF6F0]">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-[#F4C464]" />
                <span>
                  Installed! Open <strong>27th Birthday</strong> from your home screen anytime.
                </span>
              </div>
            ) : deferredPrompt ? (
              <div className="space-y-3">
                <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#F4C464]">
                  Install Your Private App
                </p>
                <p className="text-xs leading-relaxed text-[#CFC9DE]">
                  Save <strong>27th Birthday</strong> to your phone so it launches full-screen like a native app.
                </p>
                <button
                  type="button"
                  onClick={handleInstallClick}
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#F4C464]/15 px-4 py-2.5 text-sm font-semibold text-[#F4C464] ring-1 ring-[#F4C464]/45 transition hover:bg-[#F4C464]/20 active:scale-[0.98]"
                >
                  <Download className="h-4 w-4" />
                  <span>Install 27th Birthday App</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInstallDismissed(true)}
                  className="w-full py-1 text-center text-xs text-[#9C94B8] underline-offset-4 hover:text-[#FAF6F0] hover:underline"
                >
                  Continue in Browser
                </button>
              </div>
            ) : isIOS ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#F4C464]">
                    Add to iPhone Home Screen
                  </p>
                  <button
                    type="button"
                    onClick={() => setInstallDismissed(true)}
                    className="text-xs text-[#9C94B8] hover:text-[#FAF6F0]"
                  >
                    Continue in Browser
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2.5 text-xs text-[#FAF6F0]">
                  <div className="flex items-center gap-2 rounded-xl bg-white/[0.05] p-2.5 ring-1 ring-white/10">
                    <Share className="h-4 w-4 shrink-0 text-[#F4C464]" />
                    <span>1. Tap Share below</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl bg-white/[0.05] p-2.5 ring-1 ring-white/10">
                    <PlusSquare className="h-4 w-4 shrink-0 text-[#F28BA8]" />
                    <span>2. Add to Home Screen</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs leading-relaxed text-[#CFC9DE]">
                  Add <strong>27th Birthday</strong> to your home screen via your browser menu for full-screen mode.
                </p>
                <button
                  type="button"
                  onClick={() => setInstallDismissed(true)}
                  className="shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#F4C464] hover:bg-white/5"
                >
                  Continue in Browser
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Primary Gatekeeper Action */}
      <div className="w-full max-w-md space-y-2.5">
        <button
          type="button"
          onClick={handleEnter}
          className="flex min-h-[54px] w-full items-center justify-center rounded-2xl bg-gradient-to-r from-[#F4C464] via-[#FFE099] to-[#F4C464] px-5 py-3.5 text-center text-sm font-bold text-[#140E1F] shadow-[0_12px_34px_rgba(244,196,100,0.34)] transition hover:brightness-105 active:scale-[0.98]"
        >
          {BIRTHDAY_CONFIG.welcome.gatekeeperButton}
        </button>
        <p className="text-center text-[11px] text-[#9C94B8]">
          Step 1 of 6 · Private Locked Pipeline
        </p>
      </div>
    </motion.section>
  );
}
