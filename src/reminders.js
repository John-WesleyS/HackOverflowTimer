import { CONFIG } from './config.js';

// Every 2 hours (22h, 20h … 2h remaining), plus a 1-hour wrap-up warning.
const REMINDER_EVERY_HOURS = 2;
const hourMarks = [];
for (let h = CONFIG.durationHours - REMINDER_EVERY_HOURS; h >= REMINDER_EVERY_HOURS; h -= REMINDER_EVERY_HOURS) hourMarks.push(h * 3600);

/** Remaining-time marks (in seconds) that trigger a loud reminder, largest first. */
export const MILESTONES = [...hourMarks, 3600, 1800, 900, 30];

const SHORT = {
  1800: { title: '30 MINUTES REMAINING', speech: 'Attention hackers. Thirty minutes remaining.' },
  900: { title: '15 MINUTES REMAINING', speech: 'Fifteen minutes remaining. Start finalising your demo.' },
  30: { title: '30 SECONDS REMAINING', speech: 'Thirty seconds!' }
};

export function reminderFor(seconds) {
  if (SHORT[seconds]) return SHORT[seconds];
  const hours = seconds / 3600;
  if (hours === 1) return { title: '1 HOUR REMAINING', speech: 'Attention hackers. One hour remaining. Time to start wrapping up.' };
  return { title: `${hours} HOURS REMAINING`, speech: `Attention hackers. ${hours} hours remaining.` };
}

/**
 * The most recent milestone passed when the clock moved from `prev` to `curr` seconds.
 * If several were skipped (e.g. a sleeping laptop), only the latest one is returned.
 */
export function crossedMilestone(prev, curr) {
  let hit = null;
  for (const mark of MILESTONES) if (prev > mark && curr <= mark) hit = mark;
  return hit;
}

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** A spoken sentence for the time actually left on the clock, e.g. "5 hours and 12 minutes remaining." */
export function spokenRemaining(status, totalSeconds) {
  if (status === 'idle') return `Attention hackers. You will have ${CONFIG.durationHours} hours once we launch.`;
  if (status === 'completed') return SPOKEN.complete;
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const parts = h > 0
    ? [plural(h, 'hour'), m > 0 && plural(m, 'minute')]
    : [m > 0 && plural(m, 'minute'), s > 0 && plural(s, 'second')];
  return `Attention hackers. ${parts.filter(Boolean).join(' and ')} remaining.`;
}

export const SPOKEN = {
  launch: `Hack Overflow twenty twenty-six has begun. You have ${CONFIG.durationHours} hours. Happy Coding and Building!`,
  complete: 'Time is up! Hands off your keyboards. Thank you for building with us.',
  test: 'Sound check. Time reminders will sound like this.'
};
