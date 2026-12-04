import React, { useMemo } from 'react';

export default function AmbientBackdrop({ warm = false }) {
  const stars = useMemo(
    () =>
      Array.from({ length: 28 }, (_, idx) => ({
        id: idx,
        left: `${(idx * 37) % 100}%`,
        top: `${(idx * 53) % 100}%`,
        size: idx % 4 === 0 ? 3 : 2,
        opacity: 0.25 + ((idx * 17) % 55) / 100,
        delay: `${(idx % 6) * 0.7}s`,
      })),
    []
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden transition-colors duration-1000"
      style={{
        background: warm
          ? 'radial-gradient(circle at 50% 24%, #35181E 0%, #160B11 48%, #0A060B 100%)'
          : 'radial-gradient(circle at 50% 18%, #1C1545 0%, #0D0A24 48%, #080716 100%)',
      }}
    >
      {/* Top golden/rose aura */}
      <div
        className="animate-aura absolute -top-28 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full blur-3xl"
        style={{
          background: warm
            ? 'radial-gradient(circle, rgba(244, 196, 100, 0.24) 0%, rgba(242, 139, 168, 0.08) 60%, transparent 100%)'
            : 'radial-gradient(circle, rgba(244, 196, 100, 0.18) 0%, rgba(242, 139, 168, 0.12) 55%, transparent 100%)',
        }}
      />

      {/* Bottom rose glow */}
      <div
        className="absolute -bottom-32 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full blur-3xl"
        style={{
          background: warm
            ? 'radial-gradient(circle, rgba(244, 150, 82, 0.16) 0%, transparent 70%)'
            : 'radial-gradient(circle, rgba(242, 139, 168, 0.14) 0%, transparent 70%)',
        }}
      />

      {/* Subtle twinkling starfield */}
      {stars.map((star) => (
        <span
          key={star.id}
          className="absolute rounded-full bg-[#FAF6F0]"
          style={{
            left: star.left,
            top: star.top,
            width: `${star.size}px`,
            height: `${star.size}px`,
            opacity: star.opacity,
            boxShadow: '0 0 8px rgba(244, 196, 100, 0.55)',
            animation: `pulseAura ${3.5 + (star.id % 3)}s ease-in-out ${star.delay} infinite`,
          }}
        />
      ))}
    </div>
  );
}
