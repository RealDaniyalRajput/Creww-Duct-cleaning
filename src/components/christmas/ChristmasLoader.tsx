import React, { useEffect, useState } from 'react';
import crewwLogo from '../../assets/images/creww-duct-cleaning-logo.webp';
import { SnowfallCanvas } from './SnowfallCanvas';

interface ChristmasLoaderProps {
  onComplete: () => void;
}

function clamp01(val: number): number {
  return Math.max(0, Math.min(1, val));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - clamp01(t), 3);
}

function easeInOutQuad(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

export const ChristmasLoader: React.FC<ChristmasLoaderProps> = ({ onComplete }) => {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const onCompleteRef = React.useRef(onComplete);
  onCompleteRef.current = onComplete;

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const TOTAL_DURATION_MS = prefersReducedMotion ? 1800 : 4600;
  const FADE_DURATION_MS = 450;

  useEffect(() => {
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      setElapsedMs(Math.min(elapsed, TOTAL_DURATION_MS));
      if (elapsed < TOTAL_DURATION_MS) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    const fadeTimer = window.setTimeout(() => {
      setIsFadingOut(true);
    }, TOTAL_DURATION_MS);

    const doneTimer = window.setTimeout(() => {
      onCompleteRef.current();
    }, TOTAL_DURATION_MS + FADE_DURATION_MS);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [TOTAL_DURATION_MS]);

  const handleSkip = () => {
    setIsFadingOut(true);
    window.setTimeout(() => {
      onCompleteRef.current();
    }, 180);
  };

  const tSec = prefersReducedMotion ? 4.6 : elapsedMs / 1000;
  const progress = Math.min(100, Math.round((elapsedMs / TOTAL_DURATION_MS) * 100));

  // Act 1: Sleigh flies smoothly from upper-left night sky and lands on left snowbank (0.0s -> 1.3s)
  const sleighFlyProgress = easeOutCubic(tSec / 1.3);
  const sleighX = -8 + sleighFlyProgress * 8;
  const sleighY = -36 + sleighFlyProgress * 36;
  const sleighTilt = (1 - sleighFlyProgress) * 9;
  const showSantaInSleigh = tSec < 1.2;

  // Act 2: Santa steps onto foreground snow (1.1s -> 1.4s) & sweeps broom (1.4s -> 3.45s)
  const santaStepIn = easeOutCubic((tSec - 1.1) / 0.3);
  const sweepPhase = clamp01((tSec - 1.4) / 2.0);
  const isSweeping = tSec >= 1.4 && tSec < 3.45;
  const isWaving = tSec >= 3.45;

  const sweepTravelX = isSweeping
    ? -48 + easeInOutQuad(sweepPhase) * 112 + Math.sin(sweepPhase * Math.PI * 5) * 14
    : tSec >= 3.45
      ? 68
      : -64;

  const broomAngle = isSweeping
    ? Math.sin(sweepPhase * Math.PI * 7) * 26
    : isWaving
      ? -6
      : 0;

  const logoRevealPercent = prefersReducedMotion
    ? 100
    : Math.round(easeInOutQuad((tSec - 1.45) / 1.9) * 100);

  const garlandBulbs = [
    '#fbbf24',
    '#ef4444',
    '#34d399',
    '#60a5fa',
    '#fbbf24',
    '#ef4444',
    '#34d399',
    '#fbbf24',
    '#ef4444',
    '#34d399',
    '#60a5fa',
    '#fbbf24',
  ];

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="CREWW IS GETTING CHRISTMAS READY..."
      className={`fixed inset-0 z-[100] overflow-hidden select-none text-white transition-opacity duration-500 ${
        isFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        background:
          'linear-gradient(180deg, #020817 0%, #071936 44%, #0f294d 78%, #1d406b 100%)',
      }}
    >
      {/* Night Sky Stars & Winter Moon */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-16 sm:top-14 right-[8%] sm:right-[14%] w-14 h-14 sm:w-24 sm:h-24 rounded-full bg-blue-50/90 shadow-[0_0_80px_28px_rgba(191,219,254,0.32)] opacity-90" />
        <div
          className="absolute inset-0 opacity-65"
          style={{
            backgroundImage:
              'radial-gradient(1.5px 1.5px at 12% 18%, #ffffff, transparent), radial-gradient(2px 2px at 28% 12%, #dbeafe, transparent), radial-gradient(1.5px 1.5px at 44% 24%, #ffffff, transparent), radial-gradient(2px 2px at 64% 14%, #fef3c7, transparent), radial-gradient(1.5px 1.5px at 78% 28%, #ffffff, transparent), radial-gradient(1.5px 1.5px at 90% 19%, #dbeafe, transparent), radial-gradient(1.5px 1.5px at 20% 34%, #ffffff, transparent), radial-gradient(2px 2px at 54% 38%, #dbeafe, transparent)',
          }}
        />
      </div>

      {/* Warm Glowing Christmas Lights Arch */}
      <div aria-hidden="true" className="absolute top-0 inset-x-0 z-10 pointer-events-none">
        <svg
          viewBox="0 0 1440 96"
          preserveAspectRatio="none"
          className="w-full h-14 sm:h-20"
        >
          <path
            d="M0 10 Q180 62 360 18 T720 20 T1080 18 T1440 12"
            fill="none"
            stroke="#0f291e"
            strokeWidth="4"
          />
          {garlandBulbs.map((color, idx) => {
            const x = 60 + idx * 120;
            const y = idx % 2 === 0 ? 34 : 26;
            return (
              <g key={idx}>
                <circle cx={x} cy={y + 6} r="15" fill={color} opacity="0.28" />
                <rect x={x - 3} y={y - 3} width="6" height="5" rx="1" fill="#1e293b" />
                <ellipse cx={x} cy={y + 6} rx="5" ry="7" fill={color} />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Snow-Covered Pine Forest Framing Left & Right */}
      <div aria-hidden="true" className="absolute inset-x-0 bottom-14 sm:bottom-20 z-10 flex justify-between items-end pointer-events-none">
        <svg
          viewBox="0 0 360 320"
          className="w-36 sm:w-72 md:w-88 h-auto -ml-6 opacity-95"
          fill="none"
        >
          <polygon points="95,40 25,180 165,180" fill="#09221c" />
          <polygon points="95,95 15,245 175,245" fill="#09221c" />
          <polygon points="95,155 5,305 185,305" fill="#09221c" />
          <path d="M95 40 L65 98 Q82 108 95 96 Q110 107 125 98 Z" fill="#e2e8f0" />
          <path d="M95 95 L56 164 Q76 174 95 162 Q115 174 134 164 Z" fill="#f1f5f9" />
          <polygon points="215,80 155,195 275,195" fill="#0d332a" />
          <polygon points="215,130 140,255 290,255" fill="#0d332a" />
          <polygon points="215,180 125,310 305,310" fill="#0d332a" />
          <path d="M215 80 L185 138 Q200 147 215 136 Q230 147 245 138 Z" fill="#ffffff" />
          <path d="M215 130 L176 200 Q196 210 215 198 Q236 210 254 200 Z" fill="#f8fafc" />
          <path d="M215 180 L168 256 Q192 266 215 253 Q240 266 262 256 Z" fill="#f1f5f9" />
        </svg>

        <svg
          viewBox="0 0 360 320"
          className="w-36 sm:w-72 md:w-88 h-auto -mr-6 opacity-95"
          fill="none"
        >
          <polygon points="265,36 195,180 335,180" fill="#09221c" />
          <polygon points="265,95 185,245 345,245" fill="#09221c" />
          <polygon points="265,155 175,305 355,305" fill="#09221c" />
          <path d="M265 36 L235 94 Q252 104 265 92 Q280 104 295 94 Z" fill="#e2e8f0" />
          <path d="M265 95 L226 164 Q246 174 265 162 Q285 174 304 164 Z" fill="#f1f5f9" />
          <polygon points="145,86 85,198 205,198" fill="#0d332a" />
          <polygon points="145,135 70,255 220,255" fill="#0d332a" />
          <polygon points="145,184 55,310 235,310" fill="#0d332a" />
          <path d="M145 86 L115 144 Q130 152 145 142 Q160 152 175 144 Z" fill="#ffffff" />
          <path d="M145 135 L106 202 Q126 212 145 200 Q166 212 184 202 Z" fill="#f8fafc" />
          <path d="M145 184 L98 258 Q122 268 145 255 Q170 268 192 258 Z" fill="#f1f5f9" />
        </svg>
      </div>

      {/* Heavy Multi-Layered Falling Snow + Thick Accumulating Bottom Snowbank */}
      <SnowfallCanvas mode="loader" className="fixed inset-0 z-20" />

      {/* Top Skip Button */}
      <div className="absolute top-3 right-3 sm:top-5 sm:right-6 z-50">
        <button
          type="button"
          onClick={handleSkip}
          className="min-h-[44px] px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-slate-900/75 hover:bg-slate-800/95 border border-white/30 rounded-lg backdrop-blur-md shadow-lg transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
        >
          Skip Animation
        </button>
      </div>

      {/* Main Choreography Stage */}
      <div className="relative z-30 h-full w-full max-w-6xl mx-auto px-4 flex flex-col items-center justify-between pt-16 sm:pt-14 pb-12 sm:pb-16">
        
        {/* Top-Center Progress Panel (Well clear of Skip button on all screen sizes) */}
        <div className="w-full max-w-md flex flex-col items-center text-center mt-1 sm:mt-2">
          <div className="px-4 py-2.5 rounded-2xl bg-slate-950/65 border border-white/15 backdrop-blur-md shadow-xl w-full">
            <p className="text-xs sm:text-sm md:text-base font-extrabold tracking-wide text-amber-200 mb-2">
              CREWW IS GETTING CHRISTMAS READY...
            </p>
            <div className="h-2 w-full rounded-full bg-white/15 overflow-hidden border border-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-amber-300 to-red-500 transition-[width] duration-75 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-1 text-[11px] font-bold tabular-nums text-white/80">
              {progress}%
            </p>
          </div>
        </div>

        {/* Center-Upper: Clean, Unobstructed Circular CREWW Logo Reveal */}
        <div className="my-auto relative flex items-center justify-center w-44 h-44 sm:w-60 sm:h-60 z-10">
          {/* Outer Circular Ring */}
          <div className="w-full h-full rounded-full bg-[#020817] border-2 border-amber-300/75 shadow-[0_0_55px_rgba(251,191,36,0.3)] overflow-hidden relative flex items-center justify-center">
            {/* Revealed Logo Inside Perfect Circle */}
            <div
              className="w-full h-full bg-black flex items-center justify-center p-2"
              style={{
                clipPath: `inset(0 ${100 - logoRevealPercent}% 0 0 round 9999px)`,
              }}
            >
              <img
                src={crewwLogo}
                alt="CREWW DUCT CLEANING logo"
                width={220}
                height={220}
                decoding="sync"
                className="w-full h-full object-contain scale-105"
              />
            </div>

            {/* Unswept Frosted Ice Veil Inside Perfect Circle */}
            <div
              className="absolute inset-0 bg-gradient-to-br from-blue-100/95 via-slate-50/95 to-blue-200/95 flex items-center justify-center"
              style={{
                clipPath: `inset(0 0 0 ${logoRevealPercent}% round 9999px)`,
              }}
            >
              <div className="text-center px-6">
                <div className="w-16 h-1.5 bg-blue-300/65 rounded-full mx-auto mb-2" />
                <div className="w-24 h-1.5 bg-blue-300/55 rounded-full mx-auto" />
              </div>
            </div>

            {/* Golden Broom Sweep Glow Seam */}
            {isSweeping && (
              <div
                aria-hidden="true"
                className="absolute top-0 bottom-0 w-3 pointer-events-none z-20"
                style={{ left: `${logoRevealPercent}%` }}
              >
                <div className="w-full h-full bg-gradient-to-b from-transparent via-amber-300 to-transparent blur-[2px] opacity-95" />
              </div>
            )}
          </div>
        </div>

        {/* Bottom Foreground Snow Stage: Sleigh + Reindeer (Left) & Full-Body Santa (Center-Right Foreground) */}
        <div className="relative w-full h-36 sm:h-48 flex items-end justify-center pointer-events-none">
          
          {/* Desktop Sleigh + Reindeer Team */}
          <div
            aria-hidden="true"
            className="hidden sm:block absolute left-0 md:left-4 bottom-0 z-20 origin-bottom-left"
            style={{
              transform: `translate3d(${sleighX}vw, ${sleighY}vh, 0) rotate(${sleighTilt}deg)`,
            }}
          >
            <svg
              viewBox="0 0 420 160"
              className="w-64 md:w-88 lg:w-96 h-auto drop-shadow-[0_12px_20px_rgba(2,6,23,0.65)]"
              fill="none"
            >
              <ellipse cx="215" cy="148" rx="180" ry="9" fill="#0f172a" opacity="0.28" />
              <path
                d="M28 142 H145 C162 142 172 132 172 120"
                stroke="#FBBF24"
                strokeWidth="5.5"
                strokeLinecap="round"
              />
              <path d="M52 142 V124 M118 142 V124" stroke="#F59E0B" strokeWidth="4" />
              <path
                d="M28 84 C32 62 56 64 68 88 L112 94 L158 78 C168 95 162 124 140 124 H44 C30 124 24 102 28 84 Z"
                fill="#B91C1C"
                stroke="#FDE68A"
                strokeWidth="3"
              />
              <path d="M40 105 Q92 118 148 96" stroke="#FBBF24" strokeWidth="3" strokeLinecap="round" />
              <circle cx="58" cy="76" r="17" fill="#15803D" stroke="#BBF7D0" strokeWidth="2" />
              <rect x="68" y="64" width="16" height="16" rx="2" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="1.5" />
              <rect x="74" y="64" width="4" height="16" fill="#DC2626" />

              {showSantaInSleigh && (
                <g>
                  <ellipse cx="102" cy="78" rx="15" ry="18" fill="#DC2626" />
                  <circle cx="102" cy="54" r="10.5" fill="#FDE2CE" />
                  <path d="M92 56 C92 67 112 67 112 56 Z" fill="#FFFFFF" />
                  <path d="M90 48 C94 35 111 33 117 44 L90 48 Z" fill="#DC2626" />
                  <rect x="90" y="45" width="24" height="5" rx="2.5" fill="#FFFFFF" />
                  <circle cx="118" cy="44" r="3.5" fill="#FFFFFF" />
                </g>
              )}

              <path
                d="M154 88 Q210 108 265 86 Q315 92 346 74"
                stroke="#FDE68A"
                strokeWidth="2.2"
                strokeDasharray="5 3"
              />

              <g transform="translate(222, 48)">
                <path d="M22 52 L16 86 M34 52 L38 86 M56 50 L50 86 M64 50 L72 86" stroke="#78350F" strokeWidth="5.5" strokeLinecap="round" />
                <ellipse cx="44" cy="44" rx="26" ry="14" fill="#92400E" />
                <path d="M60 38 L74 16 L84 22 L70 46 Z" fill="#92400E" />
                <ellipse cx="82" cy="18" rx="11" ry="7.5" fill="#92400E" />
                <path d="M76 12 L70 -4 M72 4 L64 2 M74 2 L80 -3 M82 12 L88 -2 M85 4 L93 2" stroke="#FDE68A" strokeWidth="2.4" strokeLinecap="round" />
                <path d="M56 32 L68 50" stroke="#DC2626" strokeWidth="4" />
                <circle cx="64" cy="48" r="3" fill="#FBBF24" />
              </g>

              <g transform="translate(308, 42)">
                <path d="M22 54 L14 88 M34 54 L40 88 M56 52 L50 88 M64 52 L74 88" stroke="#78350F" strokeWidth="5.5" strokeLinecap="round" />
                <ellipse cx="44" cy="46" rx="26" ry="14" fill="#A16207" />
                <path d="M60 40 L74 16 L84 22 L70 48 Z" fill="#A16207" />
                <ellipse cx="83" cy="18" rx="11.5" ry="7.8" fill="#A16207" />
                <path d="M77 12 L71 -5 M73 4 L65 1 M83 11 L89 -4 M86 3 L94 1" stroke="#FDE68A" strokeWidth="2.5" strokeLinecap="round" />
                <circle cx="95" cy="19" r="6" fill="#EF4444" opacity="0.38" />
                <circle cx="95" cy="19" r="3.4" fill="#EF4444" />
                <circle cx="84" cy="16" r="1.5" fill="#0F172A" />
                <path d="M56 34 L68 52" stroke="#DC2626" strokeWidth="4.2" />
                <circle cx="64" cy="50" r="3.2" fill="#FBBF24" />
              </g>
            </svg>
          </div>

          {/* Mobile Sleigh + Reindeer Cleanly Left on Snowbank */}
          <div
            aria-hidden="true"
            className="sm:hidden absolute left-0 bottom-2 z-20 origin-bottom-left"
            style={{
              transform: `translate3d(${sleighX}vw, ${sleighY}vh, 0) rotate(${sleighTilt}deg)`,
            }}
          >
            <svg viewBox="0 0 420 160" className="w-40 h-auto drop-shadow-lg" fill="none">
              <path d="M28 142 H145 C162 142 172 132 172 120" stroke="#FBBF24" strokeWidth="6" strokeLinecap="round" />
              <path d="M28 84 C32 62 56 64 68 88 L112 94 L158 78 C168 95 162 124 140 124 H44 C30 124 24 102 28 84 Z" fill="#B91C1C" stroke="#FDE68A" strokeWidth="3" />
              {showSantaInSleigh && (
                <g>
                  <ellipse cx="102" cy="78" rx="15" ry="18" fill="#DC2626" />
                  <circle cx="102" cy="54" r="10.5" fill="#FDE2CE" />
                  <path d="M90 48 C94 35 111 33 117 44 L90 48 Z" fill="#DC2626" />
                </g>
              )}
              <path d="M154 88 Q210 108 265 86 Q315 92 346 74" stroke="#FDE68A" strokeWidth="2.5" strokeDasharray="5 3" />
              <g transform="translate(260, 44)">
                <path d="M22 54 L14 88 M34 54 L40 88 M56 52 L50 88 M64 52 L74 88" stroke="#78350F" strokeWidth="6" strokeLinecap="round" />
                <ellipse cx="44" cy="46" rx="26" ry="14" fill="#A16207" />
                <path d="M60 40 L74 16 L84 22 L70 48 Z" fill="#A16207" />
                <ellipse cx="83" cy="18" rx="11.5" ry="7.8" fill="#A16207" />
                <path d="M77 12 L71 -5 M83 11 L89 -4" stroke="#FDE68A" strokeWidth="3" strokeLinecap="round" />
                <circle cx="95" cy="19" r="4" fill="#EF4444" />
              </g>
            </svg>
          </div>

          {/* Large Full-Body Recognizable Santa Claus With Broom */}
          {santaStepIn > 0.02 && (
            <div
              aria-hidden="true"
              className="relative z-30"
              style={{
                opacity: santaStepIn,
                transform: `translate3d(${sweepTravelX}px, ${(1 - santaStepIn) * 14}px, 0) scale(${0.92 + santaStepIn * 0.08})`,
              }}
            >
              <svg
                viewBox="0 0 180 210"
                className="w-32 sm:w-44 md:w-48 h-auto drop-shadow-[0_14px_22px_rgba(2,6,23,0.55)]"
                fill="none"
              >
                <ellipse cx="82" cy="198" rx="46" ry="8" fill="#0f172a" opacity="0.28" />
                <rect x="52" y="168" width="22" height="24" rx="5" fill="#1E293B" />
                <path d="M46 184 H74 V194 H48 C44 194 44 184 46 184 Z" fill="#0F172A" />
                <rect x="86" y="168" width="22" height="24" rx="5" fill="#1E293B" />
                <path d="M86 184 H114 C117 184 117 194 112 194 H86 Z" fill="#0F172A" />
                <rect x="52" y="142" width="22" height="30" fill="#B91C1C" />
                <rect x="86" y="142" width="22" height="30" fill="#B91C1C" />
                <path d="M42 88 C42 74 118 74 118 88 L124 148 H36 Z" fill="#DC2626" />
                <rect x="75" y="84" width="10" height="64" rx="4" fill="#F8FAFC" />
                <rect x="34" y="142" width="92" height="11" rx="5" fill="#FFFFFF" />
                <rect x="38" y="118" width="84" height="11" rx="2" fill="#0F172A" />
                <rect x="70" y="115" width="20" height="17" rx="3" stroke="#FBBF24" strokeWidth="3.5" fill="#1E293B" />

                <g
                  style={{
                    transformOrigin: '46px 92px',
                    transform: isWaving ? 'rotate(-42deg)' : 'rotate(10deg)',
                  }}
                >
                  <path d="M46 90 L22 114" stroke="#DC2626" strokeWidth="15" strokeLinecap="round" />
                  <circle cx="20" cy="116" r="8" fill="#FFFFFF" />
                  <circle cx="16" cy="120" r="8" fill="#15803D" />
                </g>

                <circle cx="80" cy="56" r="21" fill="#FDE2CE" />
                <circle cx="71" cy="57" r="3.2" fill="#FCA5A5" opacity="0.7" />
                <circle cx="89" cy="57" r="3.2" fill="#FCA5A5" opacity="0.7" />
                <circle cx="73" cy="52" r="2.2" fill="#0F172A" />
                <circle cx="87" cy="52" r="2.2" fill="#0F172A" />
                <circle cx="80" cy="57" r="3.4" fill="#F87171" />
                <path
                  d="M58 58 C56 86 68 97 80 97 C92 97 104 86 102 58 C95 66 65 66 58 58 Z"
                  fill="#FFFFFF"
                />
                <path d="M68 61 Q74 66 80 61 Q86 66 92 61" stroke="#E2E8F0" strokeWidth="2.5" strokeLinecap="round" />
                <path d="M58 44 C64 16 98 12 116 32 L110 42 Z" fill="#DC2626" />
                <rect x="56" y="38" width="48" height="10" rx="5" fill="#FFFFFF" />
                <circle cx="118" cy="36" r="7" fill="#FFFFFF" />

                <g
                  style={{
                    transformOrigin: '112px 92px',
                    transform: `rotate(${broomAngle}deg)`,
                  }}
                >
                  <path d="M110 92 L134 118" stroke="#DC2626" strokeWidth="15" strokeLinecap="round" />
                  <circle cx="134" cy="118" r="7.5" fill="#FFFFFF" />
                  <circle cx="138" cy="122" r="8" fill="#15803D" />

                  <line
                    x1="126"
                    y1="72"
                    x2="152"
                    y2="178"
                    stroke="#B45309"
                    strokeWidth="6.5"
                    strokeLinecap="round"
                  />
                  <rect
                    x="141"
                    y="165"
                    width="18"
                    height="7"
                    rx="2"
                    transform="rotate(-14 141 165)"
                    fill="#DC2626"
                  />
                  <path
                    d="M140 172 L162 167 L174 198 L138 202 Z"
                    fill="#FBBF24"
                    stroke="#D97706"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M145 174 L144 200 M152 172 L154 200 M158 170 L165 198"
                    stroke="#92400E"
                    strokeWidth="1.4"
                    opacity="0.65"
                  />
                  {isSweeping && (
                    <g>
                      <circle cx="166" cy="196" r="5.5" fill="#FEF08A" opacity="0.95" />
                      <circle cx="176" cy="184" r="3.5" fill="#FFFFFF" opacity="0.95" />
                      <circle cx="152" cy="204" r="4" fill="#60A5FA" opacity="0.9" />
                    </g>
                  )}
                </g>
              </svg>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
