import { useCallback, useEffect, useState } from 'react';

// A log of what happened to the timer, kept in localStorage so it survives reloads and power cuts:
// launches, resets, manual time changes, finishes, and periods when the page was off.
const HISTORY_KEY = 'hackoverflow-2k26:history';
const SEEN_KEY = 'hackoverflow-2k26:lastSeen';
const MAX_ENTRIES = 60;
const HEARTBEAT_MS = 5000;
const OFF_GAP_MS = 20000; // a gap longer than this between heartbeats means the page was closed or the computer was off

function readHistory() {
  try {
    const list = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function writeHistory(list) {
  try { localStorage.setItem(HISTORY_KEY, JSON.stringify(list)); } catch { /* session-only */ }
}

function readSeen() {
  try { return JSON.parse(localStorage.getItem(SEEN_KEY) || 'null'); } catch { return null; }
}

function writeSeen(value) {
  try {
    if (value) localStorage.setItem(SEEN_KEY, JSON.stringify(value));
    else localStorage.removeItem(SEEN_KEY);
  } catch { /* session-only */ }
}

/**
 * Entries are { id, type, at, remainingMs, until? }, newest first.
 * type: 'launch' | 'set' | 'reset' | 'off' | 'complete'.
 */
export function useTimerHistory({ launchedAt, durationMs }) {
  const [history, setHistory] = useState(readHistory);

  const log = useCallback((type, remainingMs, extra = {}) => {
    const entry = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, type, at: Date.now(), remainingMs: Math.max(0, Math.round(remainingMs)), ...extra };
    const next = [entry, ...readHistory()].slice(0, MAX_ENTRIES);
    writeHistory(next);
    setHistory(next);
  }, []);

  const clear = useCallback(() => { writeHistory([]); setHistory([]); }, []);

  // On load: if the running timer's page was last seen a while ago, record the time it was off.
  useEffect(() => {
    const seen = readSeen();
    if (launchedAt !== null && seen && seen.launchedAt === launchedAt && Date.now() - seen.at > OFF_GAP_MS) {
      const remaining = durationMs - (seen.at - launchedAt);
      if (remaining > 0) log('off', remaining, { at: seen.at, until: Date.now() });
    }
    // Only on first load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Heartbeat while the timer runs, so a later load can tell how long the page was off.
  useEffect(() => {
    if (launchedAt === null) { writeSeen(null); return undefined; }
    const beat = () => {
      if (Date.now() - launchedAt < durationMs) writeSeen({ at: Date.now(), launchedAt });
      else writeSeen(null);
    };
    beat();
    const id = setInterval(beat, HEARTBEAT_MS);
    window.addEventListener('pagehide', beat);
    return () => { clearInterval(id); window.removeEventListener('pagehide', beat); };
  }, [launchedAt, durationMs]);

  // Keep other open tabs in sync.
  useEffect(() => {
    const onStorage = (e) => { if (e.key === HISTORY_KEY) setHistory(readHistory()); };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return { history, log, clear };
}
