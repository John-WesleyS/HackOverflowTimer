import { forwardRef, useEffect, useRef } from 'react';
import { CONFIG, pad } from '../config.js';
import Peeker from './Peeker.jsx';

const COPY = {
  idle: { pill: 'READY', progress: 'AWAITING LAUNCH' },
  live: { pill: 'LIVE NOW', progress: 'EVENT PROGRESS' },
  final: { pill: 'LIVE NOW', progress: 'EVENT PROGRESS' },
  completed: { pill: 'COMPLETED', caption: CONFIG.completionMessage, progress: `${CONFIG.durationHours} HOURS. INFINITE POSSIBILITIES.` }
};

/** Re-keys the digit on change so the CSS tick animation replays (skipped on first paint). */
function Digit({ value }) {
  const mounted = useRef(false);
  useEffect(() => { mounted.current = true; }, []);
  return <span key={value} className={mounted.current ? 'digit tick' : 'digit'}>{value}</span>;
}

function TimeUnit({ value, label, children }) {
  return (
    <div className="time-unit">
      {children}
      <Digit value={value} />
      <span className="unit-label">{label}</span>
    </div>
  );
}

const CountdownPanel = forwardRef(function CountdownPanel({ status, remaining, elapsed, durationMs }, ref) {
  const live = status === 'live';
  const finalTen = live && remaining <= 10 * 60 * 1000;
  const copy = COPY[finalTen ? 'final' : status];

  const totalSeconds = Math.ceil(remaining / 1000);
  const h = pad(Math.floor(totalSeconds / 3600));
  const m = pad(Math.floor((totalSeconds % 3600) / 60));
  const s = pad(totalSeconds % 60);
  const ratio = elapsed / durationMs;

  const ariaLabel = status === 'idle'
    ? `${CONFIG.durationHours} hours on the clock, waiting for launch`
    : `${Number(h)} hours, ${Number(m)} minutes, ${Number(s)} seconds ${live ? 'remaining' : '— event complete'}`;

  // Emoji beside the heading follows the state of the event.
  const mood = status === 'idle' ? '😴'
    : status === 'completed' ? '🎉'
    : remaining <= 60 * 1000 ? '😱'
    : finalTen ? '🔥'
    : '🧑‍💻';

  const className = [
    'countdown-panel',
    live && remaining <= 60 * 60 * 1000 && 'is-final-hour',
    finalTen && 'is-final-ten',
    live && remaining <= 60 * 1000 && 'is-final-minute',
    live && remaining <= 10 * 1000 && 'is-final-seconds'
  ].filter(Boolean).join(' ');

  return (
    <div className={className} ref={ref} tabIndex={-1}>
      <div className="timer-heading">
        <span className="wait-emoji wait-emoji--hourglass" aria-hidden="true">{status === 'completed' ? '⌛' : '⏳'}</span>
        <span className="status-pill"><span className="status-dot" aria-hidden="true" /><span>{copy.pill}</span></span>
        <span className="wait-emoji wait-emoji--mood" aria-hidden="true">{mood}</span>
      </div>
      <div className="timer" role="timer" aria-label={ariaLabel}>
        <TimeUnit value={h} label="HOURS" />
        <span className="separator" aria-hidden="true">:</span>
        <TimeUnit value={m} label="MINUTES" />
        <span className="separator" aria-hidden="true">:</span>
        <TimeUnit value={s} label="SECONDS">
          {/* Removed entirely in the last minute: not needed then, and the final-seconds pulse would bring it in front of the tile. */}
          {live && remaining > 60 * 1000 && <Peeker active />}
        </TimeUnit>
      </div>
      {copy.caption && <p className="timer-caption">{copy.caption}</p>}
      <div className="progress">
        <div className="progress-copy"><span>{copy.progress}</span><span>{Math.floor(ratio * 100)}%</span></div>
        <div className="progress-track" aria-hidden="true"><span className="progress-fill" style={{ width: `${ratio * 100}%` }} /></div>
      </div>
    </div>
  );
});

export default CountdownPanel;
