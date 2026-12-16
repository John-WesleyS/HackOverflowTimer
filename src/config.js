/* Countdown settings. The clock starts when an organiser presses LAUNCH. */
export const CONFIG = Object.freeze({
  eventTitle: 'HACKOVERFLOW-2k26',
  durationHours: 24,
  // The launch time is saved in localStorage under this key, so a refresh resumes the countdown.
  storageKey: 'hackoverflow-2k26:launchedAt',
  completionMessage: 'TIME IS UP. THANK YOU FOR BUILDING WITH US.'
});

export const DURATION_MS = CONFIG.durationHours * 60 * 60 * 1000;

const base = import.meta.env.BASE_URL;
export const ASSETS = Object.freeze({
  collegeLogo: `${base}assets/srkr-college-logo-from-poster.png`,
  clubLogo: `${base}assets/srkr-coding-club-logo.png`
});

export const pad = (n) => String(n).padStart(2, '0');
export const FULL_CLOCK = `${pad(CONFIG.durationHours)}:00:00`;

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
