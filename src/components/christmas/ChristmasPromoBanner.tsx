import React from 'react';
import { ArrowRight, Gift, TreePine } from 'lucide-react';
import { ChristmasCountdown } from '../../utils/christmasCampaign';

interface ChristmasPromoBannerProps {
  countdown: ChristmasCountdown;
  onClaimOffer: () => void;
}

export const ChristmasPromoBanner: React.FC<ChristmasPromoBannerProps> = ({
  countdown,
  onClaimOffer,
}) => {
  if (countdown.expired) return null;

  const pad = (val: number) => String(val).padStart(2, '0');

  return (
    <section
      aria-label="Christmas Special Offer"
      className="relative overflow-hidden bg-gradient-to-r from-[#071936] via-[#0c2d48] to-[#5b111b] text-white border-b border-amber-300/40 shadow-md"
    >
      {/* Subtle festive warm lights hairline along top */}
      <div
        aria-hidden="true"
        className="w-full h-1 bg-[repeating-linear-gradient(90deg,#dc2626_0,#dc2626_16px,#fbbf24_16px,#fbbf24_32px,#16a34a_32px,#16a34a_48px)] opacity-90"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
          {/* Left: Offer Headline & Message */}
          <div className="text-center lg:text-left max-w-xl">
            <div className="inline-flex items-center justify-center lg:justify-start gap-2 text-xs sm:text-sm font-extrabold tracking-widest uppercase text-amber-300 mb-1">
              <TreePine className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
              <span>CHRISTMAS SPECIAL!</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
              GET 40% OFF
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-slate-100 font-medium leading-snug">
              Give Your Home the Gift of Cleaner Air This Christmas!
            </p>
          </div>

          {/* Center: Live Countdown Timer */}
          <div className="flex flex-col items-center">
            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-widest text-amber-200 mb-2">
              CHRISTMAS OFFER ENDS IN
            </p>
            <div className="flex items-center gap-1.5 sm:gap-2.5 tabular-nums">
              <div className="min-w-[54px] sm:min-w-[62px] px-2.5 py-2 rounded-xl bg-slate-950/45 border border-white/15 text-center backdrop-blur-sm">
                <span className="block text-xl sm:text-2xl font-black text-white leading-none">
                  {pad(countdown.days)}
                </span>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-blue-200 mt-1">
                  Days
                </span>
              </div>
              <span aria-hidden="true" className="text-xl font-black text-amber-300">:</span>
              <div className="min-w-[54px] sm:min-w-[62px] px-2.5 py-2 rounded-xl bg-slate-950/45 border border-white/15 text-center backdrop-blur-sm">
                <span className="block text-xl sm:text-2xl font-black text-white leading-none">
                  {pad(countdown.hours)}
                </span>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-blue-200 mt-1">
                  Hours
                </span>
              </div>
              <span aria-hidden="true" className="text-xl font-black text-amber-300">:</span>
              <div className="min-w-[54px] sm:min-w-[62px] px-2.5 py-2 rounded-xl bg-slate-950/45 border border-white/15 text-center backdrop-blur-sm">
                <span className="block text-xl sm:text-2xl font-black text-white leading-none">
                  {pad(countdown.minutes)}
                </span>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-blue-200 mt-1">
                  Minutes
                </span>
              </div>
              <span aria-hidden="true" className="text-xl font-black text-amber-300">:</span>
              <div className="min-w-[54px] sm:min-w-[62px] px-2.5 py-2 rounded-xl bg-slate-950/45 border border-amber-400/50 text-center backdrop-blur-sm">
                <span className="block text-xl sm:text-2xl font-black text-amber-300 leading-none">
                  {pad(countdown.seconds)}
                </span>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-amber-200 mt-1">
                  Seconds
                </span>
              </div>
            </div>
          </div>

          {/* Right: Prominent Claim CTA */}
          <div className="w-full sm:w-auto flex justify-center lg:justify-end shrink-0">
            <button
              type="button"
              onClick={onClaimOffer}
              className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-amber-400 hover:bg-amber-300 active:scale-[0.98] text-slate-950 font-extrabold text-sm sm:text-base rounded-xl shadow-lg transition-all duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Gift className="w-5 h-5 shrink-0" />
              <span>CLAIM YOUR OFFER</span>
              <ArrowRight className="w-5 h-5 shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
