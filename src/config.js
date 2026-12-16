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

// Recorded clips playable from Voice settings. Files live in public/audio/; rename labels freely.
export const AUDIO_CLIPS = Object.freeze([
  { id: 'clip-1', label: 'Clip 1', src: `${base}audio/clip-1.mp4` },
  { id: 'clip-2', label: 'Clip 2', src: `${base}audio/clip-2.mp4` },
  { id: 'clip-3', label: 'Clip 3', src: `${base}audio/clip-3.mp4` },
  { id: 'clip-4', label: 'Clip 4', src: `${base}audio/clip-4.mp4` },
  { id: 'clip-5', label: 'Clip 5', src: `${base}audio/clip-5.mp4` },
  { id: 'clip-6', label: 'Clip 6', src: `${base}audio/clip-6.mp4` }
]);

export const pad = (n) => String(n).padStart(2, '0');
export const FULL_CLOCK = `${pad(CONFIG.durationHours)}:00:00`;

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
