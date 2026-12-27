import React, { useEffect, useState } from 'react';
import type { Language } from '../../types/v2';

interface AnimatedSplashProps {
  lang: Language;
  onFinish: () => void;
}

export const AnimatedSplash: React.FC<AnimatedSplashProps> = ({ lang, onFinish }) => {
  const [fading, setFading] = useState(false);
  const te = lang === 'te';

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => setFading(true), 1450);
    const doneTimer = window.setTimeout(() => onFinish(), 1900);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onFinish]);

  return (
    <div
      onClick={() => {
        setFading(true);
        window.setTimeout(onFinish, 220);
      }}
      role="status"
      aria-label="Loading Vizag Aqua"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-br from-[#071B35] via-[#084C72] to-[#087CA7] text-white transition-opacity duration-500 cursor-pointer ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Concentric water ripple halo */}
      <div className="relative grid h-40 w-40 place-items-center">
        <span className="va-ripple absolute inset-0 rounded-full border-2 border-[#19C7D8]/50" />
        <span className="va-ripple-delay absolute inset-0 rounded-full border-2 border-[#E7F8FA]/40" />

        <div className="va-splash-pop relative grid h-28 w-28 place-items-center rounded-[2rem] border border-white/25 bg-white/10 p-2 shadow-2xl backdrop-blur-xl">
          <img
            src={`${import.meta.env.BASE_URL}aqua-buddy.png`}
            alt="Vizag Aqua logo"
            className="va-float h-24 w-24 rounded-3xl object-cover"
          />
        </div>
      </div>

      {/* Animated Brand Title */}
      <div className="mt-7 text-center">
        <h1 className="va-splash-slide bg-gradient-to-r from-white via-[#E7F8FA] to-[#19C7D8] bg-clip-text text-4xl font-extrabold text-transparent sm:text-5xl">
          {te ? 'వైజాగ్ ఆక్వా' : 'Vizag Aqua'}
        </h1>
        <p className="va-splash-slide mt-2 text-sm font-medium text-[#d2fbff]/90 [animation-delay:420ms]">
          {te
            ? 'విశాఖపట్నం · నీటి సేవలు & వాతావరణ వేదిక'
            : 'Visakhapatnam · Water, Weather & Care'}
        </p>
      </div>

      <p className="absolute bottom-8 text-[11px] font-medium tracking-wide text-white/55">
        {te ? 'కొనసాగడానికి నొక్కండి' : 'Tap anywhere to skip'}
      </p>
    </div>
  );
};
