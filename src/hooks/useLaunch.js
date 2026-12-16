import { useCallback, useEffect, useState } from 'react';
import { CONFIG } from '../config.js';

// Storage is best effort: private browsing modes may block it, then the launch lasts for the session only.
function readLaunch() {
  try {
    const value = Number(localStorage.getItem(CONFIG.storageKey));
    // Ignore missing values and launch times in the future (e.g. after a system clock change).
    return Number.isFinite(value) && value > 0 && value <= Date.now() + 5 * 60 * 1000 ? value : null;
  } catch {
    return null;
  }
}

function writeLaunch(value) {
  try {
    if (value === null) localStorage.removeItem(CONFIG.storageKey);
    else localStorage.setItem(CONFIG.storageKey, String(value));
  } catch {
    /* session-only */
  }
}

/** The launch timestamp (ms) or null before launch, kept in localStorage and in sync across tabs. */
export function useLaunch() {
  const [launchedAt, setLaunchedAt] = useState(readLaunch);

  /** Start the clock at `startAt` (defaults to now; may be slightly in the future, e.g. after an intro animation). */
  const launch = useCallback((startAt = Date.now()) => {
    writeLaunch(startAt);
    setLaunchedAt(startAt);
  }, []);

  const reset = useCallback(() => {
    writeLaunch(null);
    setLaunchedAt(null);
  }, []);

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === CONFIG.storageKey) setLaunchedAt(readLaunch());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return { launchedAt, launch, reset };
}
