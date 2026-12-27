import React, { useEffect, useState } from 'react';
import type { Language } from '../../types/v2';

interface AnimatedSplashProps {
  lang: Language;
  onFinish: () => void;
}

/**
 * Staged kinetic brand reveal on Obsidian Liquid-Glass canvas:
 * Phase 1: "Aqua" glides in
 * Phase 2: "V" springs in beside Aqua ("AquaV")
 * Phase 3: "izag" unfolds cleanly from "V" ("AquaVizag")
 * Phase 4: Soft fade out into the app
 */
export const AnimatedSplash: React.FC<AnimatedSplashProps> = ({ lang, onFinish }) => {
  const [phase, setPhase] = useState(0);
  const te = lang === 'te';

  useEffect(() => {
    const timers = [
      window.setTimeout(() => setPhase(1), 80),
      window.setTimeout(() => setPhase(2), 560),
      window.setTimeout(() => setPhase(3), 1080),
      window.setTimeout(() => setPhase(4), 2150),
      window.setTimeout(() => onFinish(), 2620),
    ];
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [onFinish]);

  const handleSkip = () => {
    setPhase(4);
    window.setTimeout(onFinish, 200);
  };

  const aquaVisible = phase >= 1;
  const vVisible = phase >= 2;
  const izagVisible = phase >= 3;
  const exiting = phase >= 4;

  return (
    <div
      onClick={handleSkip}
      role="status"
      aria-label="Loading AquaV"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#050507] text-white transition-opacity duration-500 cursor-pointer ${
        exiting ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Subtle obsidian aurora glow orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#00F0FF]/12 blur-3xl transition-transform duration-1000"
        style={{ transform: phase >= 2 ? 'scale(1.15)' : 'scale(0.85)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-[#6366F1]/14 blur-3xl transition-transform duration-1000"
        style={{ transform: phase >= 3 ? 'scale(1.2)' : 'scale(0.85)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#10B981]/10 blur-3xl"
      />

      {/* Concentric water ripple halo & floating logo */}
      <div className="relative grid h-36 w-36 place-items-center">
        <span className="va-ripple absolute inset-0 rounded-full border border-[#00F0FF]/45" />
        <span className="va-ripple-delay absolute inset-0 rounded-full border border-[#10B981]/35" />

        <div className="va-splash-pop relative grid h-24 w-24 place-items-center rounded-[2rem] border border-white/15 bg-white/[0.06] p-2 shadow-[0_20px_60px_-10px_rgba(0,240,255,0.28)] backdrop-blur-2xl">
          <img
            src={`${import.meta.env.BASE_URL}aqua-buddy.png`}
            alt="AquaV logo"
            className="va-float h-20 w-20 rounded-3xl object-cover"
          />
        </div>
      </div>

      {/* Kinetic Wordmark: Aqua -> V (AquaV) -> izag (AquaVizag) */}
      <div className="mt-8 flex flex-col items-center text-center px-6">
        <h1 className="flex items-baseline justify-center text-4xl font-extrabold tracking-tight sm:text-5xl select-none">
          <span
            className={`inline-block text-white transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              aquaVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`}
          >
            {te ? 'ఆక్వా' : 'Aqua'}
          </span>

          <span
            className={`inline-block bg-gradient-to-br from-[#00F0FF] via-[#38BDF8] to-[#10B981] bg-clip-text text-transparent transition-all duration-500 ease-[cubic-bezier(0.18,0.89,0.32,1.25)] ${
              vVisible
                ? 'ml-[1px] scale-100 opacity-100 drop-shadow-[0_0_22px_rgba(0,240,255,0.55)]'
                : 'ml-0 scale-50 opacity-0'
            }`}
          >
            {te ? 'వి' : 'V'}
          </span>

          <span
            className={`inline-block overflow-hidden whitespace-nowrap align-baseline bg-gradient-to-r from-[#67E8F9] via-white to-[#A5B4FC] bg-clip-text text-transparent transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              izagVisible
                ? 'max-w-[160px] translate-x-0 opacity-100'
                : 'max-w-0 -translate-x-2 opacity-0'
            }`}
          >
            {te ? 'శాఖ' : 'izag'}
          </span>
        </h1>

        <p
          className={`mt-3 text-xs font-medium tracking-[0.14em] uppercase text-white/60 transition-all duration-500 ${
            izagVisible ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
          }`}
        >
          {te ? 'విశాఖపట్నం · నీటి వేదిక' : 'Visakhapatnam · Civic Water Hub'}
        </p>

        {/* Subtle step indicator dots matching Aqua -> V -> Vizag */}
        <div className="mt-5 flex items-center gap-2" aria-hidden="true">
          <span
            className={`h-1 rounded-full transition-all duration-300 ${
              aquaVisible ? 'w-5 bg-white/85' : 'w-1.5 bg-white/20'
            }`}
          />
          <span
            className={`h-1 rounded-full transition-all duration-300 ${
              vVisible ? 'w-5 bg-[#00F0FF]' : 'w-1.5 bg-white/20'
            }`}
          />
          <span
            className={`h-1 rounded-full transition-all duration-300 ${
              izagVisible ? 'w-7 bg-[#10B981]' : 'w-1.5 bg-white/20'
            }`}
          />
        </div>
      </div>

      <p className="absolute bottom-8 text-[11px] font-medium tracking-wide text-white/45">
        {te ? 'కొనసాగడానికి నొక్కండి' : 'Tap anywhere to skip'}
      </p>
    </div>
  );
};
