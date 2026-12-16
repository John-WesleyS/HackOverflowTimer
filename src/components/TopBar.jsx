import { useEffect, useState } from 'react';
import { ASSETS } from '../config.js';
import { FullscreenIcon, HistoryIcon, MutedIcon, ResetIcon, SlidersIcon, SoundIcon } from './Icons.jsx';

function useFullscreen() {
  const [active, setActive] = useState(false);
  useEffect(() => {
    const onChange = () => setActive(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);
  const toggle = async () => {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
      else await document.exitFullscreen();
    } catch {
      /* Fullscreen may be unavailable (e.g. embedded browsers). */
    }
  };
  return [active, toggle];
}

export default function TopBar({ muted, onToggleMute, onOpenVoice, onOpenTimer, showReset, onReset }) {
  const [fullscreen, toggleFullscreen] = useFullscreen();
  const soundLabel = muted ? 'Unmute time reminders (M)' : 'Mute time reminders (M)';
  const fullscreenLabel = fullscreen ? 'Exit fullscreen' : 'Enter fullscreen';

  return (
    <header className="topbar">
      <a className="brand" href="#home" aria-label="S.R.K.R Coding Club home">
        <img className="logo" src={ASSETS.clubLogo} alt="S.R.K.R Coding Club logo" />
        <span className="brand-copy"><strong>S.R.K.R</strong><small>CODING CLUB</small></span>
      </a>
      <div className="topbar-note">
        <span className="live-dot" aria-hidden="true" />
        <span>24-HOUR NATIONAL LEVEL HACKATHON</span>
      </div>
      <div className="topbar-actions">
        <button className="mute-button" id="muteButton" type="button" aria-pressed={muted} aria-label={soundLabel} title={soundLabel} onClick={onToggleMute}>
          <MutedIcon className="icon-muted" />
          <SoundIcon className="icon-unmuted" />
          <span className="mute-text" aria-hidden="true">{muted ? 'MUTED' : 'SOUND ON'}</span>
        </button>
        <button className="icon-button" type="button" aria-label="Voice settings" title="Voice settings" onClick={onOpenVoice}>
          <SlidersIcon />
        </button>
        <button className="icon-button" type="button" aria-label="Timer control and history" title="Timer control and history" onClick={onOpenTimer}>
          <HistoryIcon />
        </button>
        {showReset && (
          <button className="icon-button" id="resetButton" type="button" aria-label="Reset countdown" title="Reset countdown" onClick={onReset}>
            <ResetIcon />
          </button>
        )}
        <button className="icon-button" type="button" aria-label={fullscreenLabel} title={fullscreenLabel} onClick={toggleFullscreen}>
          <FullscreenIcon />
        </button>
      </div>
    </header>
  );
}
