import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Heart, Sparkles } from 'lucide-react';
import { BIRTHDAY_CONFIG } from '../config/content';

export default function Step6LoveLetter({
  onUnlockFinale,
  keepForeverMode,
  onReturnKeepForever,
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="relative z-10 flex min-h-[100dvh] w-full flex-col items-center justify-between px-5 py-8 safe-top safe-bottom"
    >
      {/* Top Bar */}
      <div className="flex w-full max-w-md items-center justify-between">
        <div className="flex items-center gap-2 rounded-full border border-[#F28BA8]/35 bg-[#161238]/80 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.16em] uppercase text-[#F28BA8]">
          <Heart className="h-3.5 w-3.5 fill-[#F28BA8]" />
          <span>Lengolo la Lerato</span>
        </div>

        {keepForeverMode && (
          <button
            type="button"
            onClick={onReturnKeepForever}
            className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-[#FAF6F0]/80 transition hover:bg-white/10"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back</span>
          </button>
        )}
      </div>

      {/* Romantic Love Letter Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.12, duration: 0.5 }}
        className="relative my-6 w-full max-w-md overflow-hidden rounded-3xl border border-[#F4C464]/35 bg-gradient-to-b from-[#1A133B]/95 via-[#130D2B]/95 to-[#1F102E]/95 p-6 shadow-[0_24px_70px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:p-8"
      >
        {/* Subtle corner glow */}
        <div className="pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full bg-[#F28BA8]/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 -left-16 h-40 w-40 rounded-full bg-[#F4C464]/15 blur-3xl" />

        {/* Wax-seal style emblem */}
        <div className="mb-5 flex flex-col items-center text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full border border-[#F4C464]/50 bg-gradient-to-br from-[#F28BA8]/25 to-[#F4C464]/20 text-2xl shadow-inner">
            💌
          </div>
          <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#F4C464]">
            Ho {BIRTHDAY_CONFIG.recipientFullName}
          </p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#FAF6F0]">
            Moratuoa oa ka ❤️✨
          </h1>
        </div>

        {/* Sesotho Love Letter Body */}
        <div className="space-y-4 text-left text-[15px] leading-relaxed text-[#FAF6F0]/90">
          <p>
            Moratuoa oa ka, <span className="font-semibold text-[#F4C464]">Malefu</span> 💕,
            letsatsi lena ke la hao — letsatsi le khethehileng la tsoalo ea hao ea bo-27! 🎂✨
          </p>

          <p>
            Le ha re sa tsoa kopana likhoeling tse &apos;maloa tse fetileng, pelo ea ka e se e
            utloisisa hore na u motho oa bohlokoa hakae bophelong ba ka. 🥰🌹 Ho tloha mohlang ke u
            tsebang, u tlisitse khanya, khotso le thabo eo ke neng ke sa e lebella.
          </p>

          <p>
            U moratuoa ea molemo, ea mosa, ea nang le pelo e ntle le pososelo e qhibilisang pelo ea
            ka letsatsi le leng le le leng. 💖🌸 Ke leboha Molimo ka uena le ka nako eohle eo re e
            qetang hammoho.
          </p>

          <p>
            Ka letsatsi lena la hao la tsoalo, ke u lakaletsa bophelo bo bolelele, mahlohonolo a
            mangata, le katleho ho tsohle tseo u li etsang. 🙏💫 Ke tla lula ke le ka lehlakoreng
            la hao, ke u rata, ke u tšehetsa, ebile ke u rapella.
          </p>

          <p className="pt-2 font-display text-lg italic text-[#F28BA8]">
            Ke u rata haholo, pelo ea ka. Letsatsi le monate la tsoalo! ❤️💍🥂
          </p>
        </div>

        {/* Divider & Signature */}
        <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-[#FAF6F0]/70">
          <span className="flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[#F4C464]" />
            <span>Ka lerato lohle</span>
          </span>
          <span className="font-semibold text-[#F4C464]">Moratuoa oa hao ❤️</span>
        </div>
      </motion.div>

      {/* Continue Button */}
      <div className="w-full max-w-md">
        <button
          type="button"
          onClick={onUnlockFinale}
          className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#F4C464] via-[#F6D386] to-[#E5A93C] px-6 py-3.5 text-base font-bold text-[#140E1F] shadow-[0_12px_32px_rgba(244,196,100,0.32)] transition active:scale-[0.98]"
        >
          <span>Open Your Final Keepsake →</span>
        </button>
      </div>
    </motion.section>
  );
}
