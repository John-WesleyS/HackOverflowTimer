import { useEffect, useRef, useState } from 'react';
import { pad } from '../config.js';

export const clockText = (ms) => {
  const t = Math.max(0, Math.ceil(ms / 1000));
  return `${pad(Math.floor(t / 3600))}:${pad(Math.floor((t % 3600) / 60))}:${pad(t % 60)}`;
};

const when = (t) => new Date(t).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
const timeOnly = (t) => new Date(t).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });

const KIND = {
  launch: { icon: '🚀', title: 'Launched', left: 'started at' },
  set: { icon: '🛠️', title: 'Timer set manually', left: 'set to' },
  reset: { icon: '↺', title: 'Reset', left: 'time left was' },
  off: { icon: '⏻', title: 'Screen was off', left: 'time left when it went off' },
  complete: { icon: '🏁', title: 'Finished', left: '' }
};

function TimeField({ id, label, value, max, onChange }) {
  return (
    <label className="tc-unit" htmlFor={id}>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={0}
        max={max}
        value={value}
        onChange={(e) => onChange(e.target.value === '' ? '' : Math.min(max, Math.max(0, Math.floor(Number(e.target.value) || 0))))}
        onFocus={(e) => e.target.select()}
      />
      <span>{label}</span>
    </label>
  );
}

/**
 * Timer control: set the time left (to resume after a reset, crash or power cut) and see the history
 * of launches, resets, manual changes and times the page was off.
 */
export default function TimerControl({ open, onClose, status, remaining, durationMs, history, onApply, onClearHistory }) {
  const dialogRef = useRef(null);
  const [h, setH] = useState(0);
  const [m, setM] = useState(0);
  const [s, setS] = useState(0);
  const maxHours = Math.floor(durationMs / 3600000);

  const fill = (ms) => {
    const t = Math.max(0, Math.ceil(ms / 1000));
    setH(Math.floor(t / 3600)); setM(Math.floor((t % 3600) / 60)); setS(t % 60);
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      // Start from what the clock shows now (or the full duration before launch).
      fill(status === 'live' ? remaining : durationMs);
      dialog.showModal();
    }
    if (!open && dialog.open) dialog.close();
    // Only when opening.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const ms = Math.min(durationMs, ((Number(h) || 0) * 3600 + (Number(m) || 0) * 60 + (Number(s) || 0)) * 1000);
  const valid = ms > 0;

  const apply = (value) => {
    const verb = status === 'live' ? 'Change the running timer' : 'Start the timer';
    if (!window.confirm(`${verb} to ${clockText(value)} remaining?`)) return;
    onApply(value);
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className="voice-dialog tc-dialog"
      aria-labelledby="tc-title"
      onClose={onClose}
      onClick={(e) => { if (e.target === dialogRef.current) onClose(); }}
    >
      <div className="voice-card">
        <div className="voice-head">
          <div>
            <p className="voice-kicker">ORGANISER TOOLS</p>
            <h2 id="tc-title">Timer control</h2>
          </div>
          <button className="voice-close" type="button" aria-label="Close timer control" onClick={onClose}>×</button>
        </div>

        <div className="voice-field">
          <span className="voice-label">Set time remaining</span>
          <div className="tc-time">
            <TimeField id="tc-h" label="HRS" value={h} max={maxHours} onChange={setH} />
            <b aria-hidden="true">:</b>
            <TimeField id="tc-m" label="MIN" value={m} max={59} onChange={setM} />
            <b aria-hidden="true">:</b>
            <TimeField id="tc-s" label="SEC" value={s} max={59} onChange={setS} />
          </div>
          <p className="voice-note">
            The timer will continue from exactly this time. Use it to resume after a reset, a crash or a power cut.
            {status === 'live' && ` Now showing ${clockText(remaining)}.`}
          </p>
          <div className="tc-actions">
            {status === 'live' && <button className="text-button" type="button" onClick={() => fill(remaining)}>Use current time</button>}
            <button className="voice-preview" type="button" disabled={!valid} onClick={() => apply(ms)}>
              {status === 'live' ? 'Set timer' : '▶ Start from this time'}
            </button>
          </div>
        </div>

        <div className="voice-field">
          <div className="voice-field-head">
            <span className="voice-label">History</span>
            {history.length > 0 && (
              <button className="link-button" type="button" onClick={() => { if (window.confirm('Clear the timer history?')) onClearHistory(); }}>Clear</button>
            )}
          </div>
          {history.length === 0 ? (
            <p className="voice-note">Nothing yet. Launches, resets, manual changes and times the screen went off will appear here.</p>
          ) : (
            <ol className="tc-history">
              {history.map((e) => {
                const kind = KIND[e.type] ?? { icon: '•', title: e.type, left: 'time left' };
                const canResume = e.type !== 'complete' && e.remainingMs > 0;
                return (
                  <li key={e.id} className={`tc-entry is-${e.type}`}>
                    <span className="tc-icon" aria-hidden="true">{kind.icon}</span>
                    <div className="tc-body">
                      <strong>{kind.title}</strong>
                      <small>
                        {e.type === 'off' ? `${when(e.at)} → ${timeOnly(e.until)}` : when(e.at)}
                      </small>
                      {kind.left && <small>{kind.left} <b>{clockText(e.remainingMs)}</b></small>}
                    </div>
                    {canResume && (
                      <button className="tc-resume" type="button" onClick={() => apply(e.remainingMs)} title={`Resume from ${clockText(e.remainingMs)}`}>
                        Resume
                      </button>
                    )}
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </div>
    </dialog>
  );
}
