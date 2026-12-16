import { useCallback, useEffect, useRef, useState } from 'react';
import { AUDIO_CLIPS } from '../config.js';

const formatTime = (s) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '–:––');

/** Plays one recorded clip at a time, exactly as recorded (not affected by mute or voice settings). */
export function useClipPlayer() {
  const audioRef = useRef(null);
  const [playingId, setPlayingId] = useState(null);
  const [progress, setProgress] = useState(0);

  const stop = useCallback(() => {
    const audio = audioRef.current;
    audioRef.current = null;
    if (audio) { audio.pause(); audio.src = ''; }
    setPlayingId(null);
    setProgress(0);
  }, []);

  const play = useCallback((clip) => {
    stop();
    const audio = new Audio(clip.src);
    audioRef.current = audio;
    audio.addEventListener('timeupdate', () => {
      if (audioRef.current === audio && audio.duration) setProgress(audio.currentTime / audio.duration);
    });
    audio.addEventListener('ended', () => { if (audioRef.current === audio) stop(); });
    audio.addEventListener('error', () => { if (audioRef.current === audio) stop(); });
    setPlayingId(clip.id);
    audio.play().catch(() => { if (audioRef.current === audio) stop(); });
  }, [stop]);

  useEffect(() => stop, [stop]);
  return { playingId, progress, play, stop };
}

/** Reads each clip's length once, so the list can show it before playing. */
function useDurations(enabled) {
  const [durations, setDurations] = useState({});
  useEffect(() => {
    if (!enabled) return undefined;
    const probes = AUDIO_CLIPS.map((clip) => {
      const a = new Audio();
      a.preload = 'metadata';
      a.addEventListener('loadedmetadata', () => setDurations((d) => ({ ...d, [clip.id]: a.duration })));
      a.src = clip.src;
      return a;
    });
    return () => probes.forEach((a) => { a.src = ''; });
  }, [enabled]);
  return durations;
}

export default function AudioClips({ player, onBeforePlay, open }) {
  const durations = useDurations(open);
  const { playingId, progress, play, stop } = player;

  return (
    <div className="voice-field">
      <span className="voice-label" id="clips-label">Audio clips</span>
      <ul className="clip-list" aria-labelledby="clips-label">
        {AUDIO_CLIPS.map((clip) => {
          const playing = clip.id === playingId;
          return (
            <li key={clip.id}>
              <button
                type="button"
                className={playing ? 'clip is-playing' : 'clip'}
                aria-pressed={playing}
                aria-label={`${playing ? 'Stop' : 'Play'} ${clip.label}`}
                onClick={() => {
                  if (playing) { stop(); return; }
                  onBeforePlay();
                  play(clip);
                }}
              >
                <span className="clip-icon" aria-hidden="true">{playing ? '■' : '▶'}</span>
                <span className="clip-name">{clip.label}</span>
                <span className="clip-time">{formatTime(durations[clip.id])}</span>
                <span className="clip-bar" aria-hidden="true"><span style={{ width: `${playing ? progress * 100 : 0}%` }} /></span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="voice-note">Click a clip to play it; click again to stop. Clips play as recorded, even when muted.</p>
    </div>
  );
}
