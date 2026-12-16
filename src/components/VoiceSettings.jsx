import { useEffect, useRef, useState } from 'react';
import { VOICE_PRESETS } from '../hooks/useAudio.js';
import { voiceForText } from '../language.js';
import AudioClips, { useClipPlayer } from './AudioClips.jsx';

const IS_EDGE = typeof navigator !== 'undefined' && /\bEdg\//.test(navigator.userAgent);

function Slider({ id, label, min, max, step, value, onChange, low, high, format }) {
  return (
    <div className="voice-field">
      <div className="voice-field-head">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id}>{format(value)}</output>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
      <div className="voice-scale" aria-hidden="true"><span>{low}</span><span>{high}</span></div>
    </div>
  );
}

/**
 * Modal panel to choose the voice and adjust pitch, speed and volume, with a live preview.
 * Preview speaks the custom message if one is typed (any language), otherwise `getSample()`:
 * the real time left on the clock right now.
 */
export default function VoiceSettings({ open, onClose, voices, activeVoice, settings, onChange, onReset, onPreview, onStop, getSample }) {
  const dialogRef = useRef(null);
  const [message, setMessage] = useState('');
  const trimmed = message.trim();
  const match = trimmed ? voiceForText(voices, activeVoice, trimmed) : null;
  const clips = useClipPlayer();
  const stopClips = clips.stop;
  const stopAll = () => { stopClips(); onStop(); };

  const preview = () => {
    stopClips();
    if (!trimmed) { onPreview(getSample()); return; }
    // No installed voice for the language: still try, letting the browser pick by language code.
    onPreview(trimmed, match.voice, match.missing ? match.language.lang : null);
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    if (!open) stopClips();
  }, [open, stopClips]);

  const activePreset = VOICE_PRESETS.find((p) => p.pitch === settings.pitch && p.rate === settings.rate)?.name;

  return (
    <dialog
      ref={dialogRef}
      className="voice-dialog"
      aria-labelledby="voice-title"
      onClose={onClose}
      onClick={(e) => { if (e.target === dialogRef.current) onClose(); }}
    >
      <div className="voice-card">
        <div className="voice-head">
          <div>
            <p className="voice-kicker">REMINDER VOICE</p>
            <h2 id="voice-title">Voice settings</h2>
          </div>
          <button className="voice-close" type="button" aria-label="Close voice settings" onClick={onClose}>×</button>
        </div>

        <div className="voice-field">
          <label htmlFor="voice-select">Voice</label>
          <select
            id="voice-select"
            value={settings.voiceURI}
            onChange={(e) => onChange({ voiceURI: e.target.value })}
            disabled={voices.length === 0}
          >
            <option value="">Automatic{activeVoice && !settings.voiceURI ? ` — ${activeVoice.name}` : ''}</option>
            {voices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>{v.name} ({v.lang})</option>
            ))}
          </select>
          <p className="voice-note">
            {voices.length === 0
              ? 'No voices found in this browser.'
              : `${voices.length} voices installed on this computer. Microsoft Edge offers natural "Online" voices.`}
          </p>
        </div>

        <div className="voice-field">
          <span className="voice-label">Tone presets</span>
          <div className="voice-presets">
            {VOICE_PRESETS.map((p) => (
              <button
                key={p.name}
                type="button"
                className={p.name === activePreset ? 'preset is-active' : 'preset'}
                aria-pressed={p.name === activePreset}
                onClick={() => { onChange({ pitch: p.pitch, rate: p.rate }); setTimeout(preview, 0); }}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>

        <Slider id="voice-pitch" label="Pitch" min={0.5} max={2} step={0.05} value={settings.pitch}
          onChange={(pitch) => onChange({ pitch })} low="Deeper" high="Higher" format={(v) => v.toFixed(2)} />
        <Slider id="voice-rate" label="Speed" min={0.6} max={1.6} step={0.05} value={settings.rate}
          onChange={(rate) => onChange({ rate })} low="Slower" high="Faster" format={(v) => `${v.toFixed(2)}×`} />
        <Slider id="voice-volume" label="Voice volume" min={0.1} max={1} step={0.05} value={settings.volume}
          onChange={(volume) => onChange({ volume })} low="Quiet" high="Loud" format={(v) => `${Math.round(v * 100)}%`} />

        <div className="voice-field">
          <div className="voice-field-head">
            <label htmlFor="voice-message">Custom message</label>
            {message && <button className="link-button" type="button" onClick={() => setMessage('')}>Clear</button>}
          </div>
          <textarea
            id="voice-message"
            rows={3}
            maxLength={500}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type anything in any language, e.g. అందరికీ స్వాగతం · सभी का स्वागत है · Welcome hackers!"
          />
          <p className={match?.missing ? 'voice-note is-warning' : 'voice-note'} aria-live="polite">
            {!trimmed && 'Leave empty to hear the time remaining on the clock.'}
            {match && !match.language && `Speaks with: ${match.voice?.name ?? 'browser default voice'}`}
            {match?.language && !match.missing && `Detected ${match.language.name} · speaks with ${match.voice.name}`}
            {match?.missing && `Detected ${match.language.name}, but no ${match.language.name} voice is installed in this browser. ${IS_EDGE ? 'Add' : 'Open this page in Microsoft Edge (it has online Indian-language voices), or add'} the language in Windows Settings → Time & language → Speech.`}
          </p>
        </div>

        <AudioClips player={clips} onBeforePlay={onStop} open={open} />

        <div className="voice-actions">
          <button className="text-button" type="button" onClick={onReset}>Reset defaults</button>
          <div className="voice-actions-right">
            <button className="text-button" type="button" onClick={stopAll}>Stop</button>
            <button className="voice-preview" type="button" onClick={preview}>▶ Preview voice</button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
