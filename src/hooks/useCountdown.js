import { useEffect, useState } from 'react';

/**
 * Derives the countdown from the launch time and Date.now() on every tick,
 * so refreshes, sleeping laptops and throttled tabs never accumulate drift.
 */
export function useCountdown(launchedAt, durationMs) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (launchedAt === null) return undefined;
    let timeoutId = 0;
    const tick = () => {
      clearTimeout(timeoutId);
      const current = Date.now();
      setNow(current);
      const elapsed = Math.max(0, current - launchedAt);
      // Wake just after the next whole-second boundary until the clock reaches zero.
      if (elapsed < durationMs) timeoutId = setTimeout(tick, 1000 - (elapsed % 1000) + 15);
    };
    const onVisible = () => { if (!document.hidden) tick(); };
    tick();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearTimeout(timeoutId);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [launchedAt, durationMs]);

  if (launchedAt === null) return { status: 'idle', remaining: durationMs, elapsed: 0 };
  const elapsed = Math.min(durationMs, Math.max(0, now - launchedAt));
  const remaining = durationMs - elapsed;
  return { status: remaining > 0 ? 'live' : 'completed', remaining, elapsed };
}
