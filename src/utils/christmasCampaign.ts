import { useEffect, useState } from 'react';

export interface ChristmasCountdown {
  expired: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

/**
 * Seasonal Campaign Boundaries in America/New_York (EST = UTC-5 in December)
 *
 * Activation: Dec 13, 2026 00:00:00 America/New_York -> 2026-12-13T05:00:00.000Z
 * Offer End:  Dec 26, 2026 23:59:59 America/New_York -> 2026-12-27T04:59:59.999Z
 * Restoration: Dec 27, 2026 00:00:00 America/New_York -> 2026-12-27T05:00:00.000Z
 */
export const CHRISTMAS_START_UTC = Date.UTC(2026, 11, 13, 5, 0, 0, 0);
export const CHRISTMAS_END_UTC = Date.UTC(2026, 11, 27, 5, 0, 0, 0);

/**
 * Returns true strictly within Dec 13, 2026 00:00:00 through Dec 26, 2026 23:59:59 (America/New_York).
 * Automatically returns false starting Dec 27, 2026 00:00:00 America/New_York.
 */
export function isChristmasCampaignActive(nowMs: number = Date.now()): boolean {
  return nowMs >= CHRISTMAS_START_UTC && nowMs < CHRISTMAS_END_UTC;
}

/**
 * Computes real-time countdown toward Dec 26, 2026 at 11:59:59 PM America/New_York.
 */
export function getChristmasCountdown(nowMs: number = Date.now()): ChristmasCountdown {
  if (nowMs >= CHRISTMAS_END_UTC) {
    return {
      expired: true,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    };
  }

  // Remaining milliseconds until the end of Dec 26, 2026 11:59:59 PM EST
  const remainingMs = Math.max(0, CHRISTMAS_END_UTC - nowMs - 1);
  const totalSeconds = Math.floor(remainingMs / 1000);

  return {
    expired: false,
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

export interface ChristmasCampaignState {
  isActive: boolean;
  countdown: ChristmasCountdown;
}

/**
 * Reactive hook that updates every second so both the countdown timer and
 * automatic Dec 27 restoration happen seamlessly—even on open tabs or refreshes.
 */
export function useChristmasCampaign(): ChristmasCampaignState {
  const [state, setState] = useState<ChristmasCampaignState>(() => {
    const now = Date.now();
    return {
      isActive: isChristmasCampaignActive(now),
      countdown: getChristmasCountdown(now),
    };
  });

  useEffect(() => {
    const syncState = () => {
      const now = Date.now();
      setState({
        isActive: isChristmasCampaignActive(now),
        countdown: getChristmasCountdown(now),
      });
    };

    syncState();
    const intervalId = window.setInterval(syncState, 1000);
    window.addEventListener('focus', syncState);
    document.addEventListener('visibilitychange', syncState);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', syncState);
      document.removeEventListener('visibilitychange', syncState);
    };
  }, []);

  return state;
}
