import { forwardRef, useEffect, useRef } from 'react';
import { CONFIG, pad } from '../config.js';

const COPY = {
  idle: { label: 'READY FOR LAUNCH', pill: 'READY', caption: `${CONFIG.durationHours} HOURS ON THE CLOCK`, progress: 'AWAITING LAUNCH' },
  live: { label: 'TIME LEFT TO BUILD', pill: 'LIVE NOW', caption: 'THE BUILD IS UNDERWAY', progress: 'EVENT PROGRESS' },
  final: { label: 'FINAL COUNTDOWN', pill: 'LIVE NOW', caption: 'MAKE EVERY SECOND COUNT', progress: 'EVENT PROGRESS' },
  completed: { label: 'EVENT COMPLETE', pill: 'COMPLETED', caption: CONFIG.completionMessage, progress: `${CONFIG.durationHours} HOURS. INFINITE POSSIBILITIES.` }
};

/** Re-keys the digit on change so the CSS tick animation replays (skipped on first paint). */
function Digit({ value }) {
  const mounted = useRef(false);
  useEffect(() => { mounted.current = true; }, []);
  return <span key={value} className={mounted.current ? 'digit tick' : 'digit'}>{value}</span>;
}

function TimeUnit({ value, label }) {
  return (
    <div className="time-unit">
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

  const className = [
    'countdown-panel',
    live && remaining <= 60 * 60 * 1000 && 'is-final-hour',
    finalTen && 'is-final-ten',
    live && remaining <= 60 * 1000 && 'is-final-minute',
    live && remaining <= 10 * 1000 && 'is-final-seconds'
  ].filter(Boolean).join(' ');

  return (
    <div className="panel-wrap">
      <span className="panel-aura panel-aura--a" aria-hidden="true" />
      <span className="panel-aura panel-aura--b" aria-hidden="true" />
      <span className="panel-aura panel-aura--c" aria-hidden="true" />
      <div className={className} ref={ref} tabIndex={-1}>
        <div className="timer-heading">
          <span className="timer-label">{copy.label}</span>
          <span className="status-pill"><span className="status-dot" aria-hidden="true" /><span>{copy.pill}</span></span>
        </div>
        <div className="timer" role="timer" aria-label={ariaLabel}>
          <TimeUnit value={h} label="HOURS" />
          <span className="separator" aria-hidden="true">:</span>
          <TimeUnit value={m} label="MINUTES" />
          <span className="separator" aria-hidden="true">:</span>
          <TimeUnit value={s} label="SECONDS" />
        </div>
        <p className="timer-caption">{copy.caption}</p>
        <div className="progress">
          <div className="progress-copy"><span>{copy.progress}</span><span>{Math.floor(ratio * 100)}%</span></div>
          <div className="progress-track" aria-hidden="true"><span className="progress-fill" style={{ width: `${ratio * 100}%` }} /></div>
        </div>
      </div>
    </div>
  );
});

export default CountdownPanel;
