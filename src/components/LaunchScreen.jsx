import { useEffect, useRef } from 'react';
import { ASSETS, CONFIG, FULL_CLOCK } from '../config.js';
import { RocketIcon } from './Icons.jsx';
import TechRoll from './TechRoll.jsx';

/**
 * Full-screen gate shown before launch.
 * phase: 'shown' (waiting) → 'launching' (rocket, rolling logos, 😎 hype message) → 'leaving' (fade out).
 */
export default function LaunchScreen({ phase, onLaunch, muted, onToggleMute, onTestSound, onOpenVoice, onOpenTimer }) {
  const buttonRef = useRef(null);
  useEffect(() => { buttonRef.current?.focus({ preventScroll: true }); }, []);

  const busy = phase !== 'shown';
  const animating = phase === 'launching' || phase === 'leaving';

  return (
    <section
      className={`launch-screen is-${phase}`}
      role="dialog" aria-modal="true" aria-labelledby="launch-title" aria-describedby="launch-hint"
    >
      <div className="launch-inner">
        <div className="launch-logos">
          <img className="logo" src={ASSETS.clubLogo} alt="S.R.K.R Coding Club logo" />
        </div>
        <p className="eyebrow"><span className="eyebrow-line" />S.R.K.R CODING CLUB PRESENTS<span className="eyebrow-line" /></p>
        <h2 className="launch-title" id="launch-title">HACKOVERFLOW<span className="accent">-2k26</span></h2>
        <p className="launch-preview" aria-hidden="true">{FULL_CLOCK}</p>
        <button
          ref={buttonRef}
          id="launchButton"
          className={busy ? 'launch-button is-launching' : 'launch-button'}
          type="button" disabled={busy} onClick={onLaunch}
        >
          <span className="launch-ring" aria-hidden="true" />
          <span className="launch-ring launch-ring--late" aria-hidden="true" />
          <span className="launch-core">
            <span className="launch-rocket" aria-hidden="true">
              <RocketIcon />
              <span className="launch-flame" />
            </span>
            <span className="launch-word">{busy ? 'LIFT-OFF' : 'LAUNCH'}</span>
          </span>
        </button>
        <p className="launch-hint" id="launch-hint">
          {busy ? 'Ignition… the countdown is starting' : `Press launch to start the ${CONFIG.durationHours}-hour countdown`}
        </p>
        <div className="launch-sound">
          <span>{muted ? 'Voice reminders muted' : 'Voice reminders on'}</span>
          <button className="text-button" type="button" onClick={onTestSound} disabled={muted || busy}>Test sound</button>
          <button className="text-button" type="button" onClick={onOpenVoice} disabled={busy}>Voice settings</button>
          <button className="text-button" type="button" onClick={onToggleMute} aria-pressed={muted} disabled={busy}>{muted ? 'Unmute' : 'Mute'}</button>
        </div>
        <button className="launch-resume" type="button" onClick={onOpenTimer} disabled={busy}>
          Resume a previous timer or start from a set time →
        </button>
      </div>

      {animating && <TechRoll />}

      {animating && (
        <div className="launch-hype">
          <div className="hype-face" aria-hidden="true">
            <span className="hype-emoji">😎</span>
            <span className="hype-thumb">👍</span>
          </div>
          <p className="hype-text">Let&apos;s begin the battle, guys!</p>
        </div>
      )}
    </section>
  );
}
