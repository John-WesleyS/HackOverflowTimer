import { useCallback, useEffect, useRef, useState } from 'react';
import { DURATION_MS, FULL_CLOCK, prefersReducedMotion } from './config.js';
import { crossedMilestone, reminderFor, spokenRemaining, SPOKEN } from './reminders.js';
import { useLaunch } from './hooks/useLaunch.js';
import { useCountdown } from './hooks/useCountdown.js';
import { useAudio } from './hooks/useAudio.js';
import { useTimerHistory } from './hooks/useTimerHistory.js';
import TopBar from './components/TopBar.jsx';
import EventIntro from './components/EventIntro.jsx';
import CountdownPanel from './components/CountdownPanel.jsx';
import BottomRow from './components/BottomRow.jsx';
import Footer from './components/Footer.jsx';
import LaunchScreen from './components/LaunchScreen.jsx';
import Finale from './components/Finale.jsx';
import Particles from './components/Particles.jsx';
import SideDecor from './components/SideDecor.jsx';
import VoiceSettings from './components/VoiceSettings.jsx';
import TimerControl, { clockText } from './components/TimerControl.jsx';
import { BellIcon, SoundIcon } from './components/Icons.jsx';

const EXIT_MS = 720;
const LAUNCH_SEQUENCE_MS = 9200; // rocket + rolling logos + 😎 message, before the timer appears
const REVEAL_MS = 1800;
const TOAST_MS = 6000;
const FINALE_MS = 10200; // bouquet + congratulations + car drive, before the final 00:00:00 is shown
const FINALE_EXIT_MS = 800;

export default function App() {
  const { launchedAt, launch, reset } = useLaunch();
  const { status, remaining, elapsed } = useCountdown(launchedAt, DURATION_MS);
  const audio = useAudio();
  const { remind, toggleMute } = audio;
  const timerHistory = useTimerHistory({ launchedAt, durationMs: DURATION_MS });
  const { log } = timerHistory;

  // Launch gate: 'shown' → 'launching' (rocket + logos + sparks) → 'leaving' (fade) → 'hidden'.
  const [gate, setGate] = useState(launchedAt === null ? 'shown' : 'hidden');
  const gateRef = useRef(gate);
  gateRef.current = gate;
  const [revealing, setRevealing] = useState(false);
  const launchTimer = useRef(0);
  useEffect(() => () => clearTimeout(launchTimer.current), []);
  const [flareKey, setFlareKey] = useState(0);
  const [announcement, setAnnouncement] = useState('');
  const [toast, setToast] = useState(null);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [timerOpen, setTimerOpen] = useState(false);
  const resumingRef = useRef(null); // ms left when Timer control starts a stopped clock (not LAUNCH)
  const adjustedRef = useRef(false); // the clock jumped because of Timer control: skip reminders for that jump
  const panelRef = useRef(null);
  // End celebration: null → 'shown' → 'leaving' → null, then the 00:00:00 timer animates back in.
  const [finale, setFinale] = useState(null);
  const finaleTimers = useRef([]);
  useEffect(() => () => finaleTimers.current.forEach(clearTimeout), []);

  const flare = useCallback(() => {
    if (!prefersReducedMotion()) setFlareKey((k) => k + 1);
  }, []);

  /** A time reminder: loud chime + voice (unless muted), visual toast, screen-reader text. */
  const notify = useCallback((kind, title, speech) => {
    remind(kind, speech);
    setToast({ id: Date.now(), title });
    setAnnouncement(title);
  }, [remind]);

  useEffect(() => {
    if (!toast) return undefined;
    const id = setTimeout(() => setToast(null), TOAST_MS);
    return () => clearTimeout(id);
  }, [toast]);

  // Follow launch/reset, including changes made in another tab.
  useEffect(() => {
    if (launchedAt === null) { setGate('shown'); return undefined; }
    const wasGated = gateRef.current !== 'hidden';
    setGate((g) => (g === 'shown' || g === 'launching' ? 'leaving' : g));
    let revealTimer = 0;
    const id = setTimeout(() => {
      setGate('hidden');
      panelRef.current?.focus({ preventScroll: true });
      // Animate the timer in only when it was just revealed (not when a running page is reopened).
      if (wasGated && !prefersReducedMotion()) {
        setRevealing(true);
        revealTimer = setTimeout(() => setRevealing(false), REVEAL_MS);
      }
    }, prefersReducedMotion() ? 0 : EXIT_MS);
    return () => { clearTimeout(id); clearTimeout(revealTimer); };
  }, [launchedAt]);

  const endFinale = useCallback(() => {
    finaleTimers.current.forEach(clearTimeout);
    setFinale('leaving');
    finaleTimers.current = [
      setTimeout(() => {
        setFinale(null);
        flare();
        setRevealing(true);
        finaleTimers.current.push(setTimeout(() => setRevealing(false), REVEAL_MS));
      }, FINALE_EXIT_MS)
    ];
  }, [flare]);

  const startFinale = useCallback(() => {
    if (prefersReducedMotion()) { flare(); return; }
    finaleTimers.current.forEach(clearTimeout);
    setFinale('shown');
    finaleTimers.current = [setTimeout(endFinale, FINALE_MS)];
  }, [flare, endFinale]);

  // A reset or a new time during the celebration cancels it.
  useEffect(() => {
    if (status !== 'completed' && finale) { finaleTimers.current.forEach(clearTimeout); setFinale(null); }
  }, [status, finale]);

  const handleLaunch = () => {
    if (launchedAt !== null || gate !== 'shown') return;
    if (prefersReducedMotion()) { log('launch', DURATION_MS); launch(); return; }
    // Play the launch sequence first; the clock starts when the timer is revealed, so it shows 24:00:00.
    setGate('launching');
    remind('liftoff');
    launchTimer.current = setTimeout(() => {
      // The clock starts once the fade-out and reveal finish, so the timer appears at a full 24:00:00.
      log('launch', DURATION_MS);
      launch(Date.now() + EXIT_MS + 700);
      flare();
    }, LAUNCH_SEQUENCE_MS);
  };

  const handleReset = () => {
    const ok = window.confirm(`Reset the countdown?\n\nThe timer will go back to ${FULL_CLOCK} and wait for a new launch.`);
    if (!ok) return;
    log('reset', status === 'live' ? remaining : 0);
    reset();
  };

  /** Timer control: run the clock from exactly `ms` remaining (resume after a reset, crash or power cut). */
  const applyRemaining = (ms) => {
    clearTimeout(launchTimer.current);
    const wasLive = status === 'live';
    log('set', ms);
    adjustedRef.current = true;
    resumingRef.current = wasLive ? null : ms;
    launch(Date.now() - (DURATION_MS - ms));
    if (wasLive) {
      const left = spokenRemaining('live', Math.ceil(ms / 1000)).replace('Attention hackers. ', '');
      notify('reminder', `TIMER SET TO ${clockText(ms)}`, `Timer adjusted. ${left}`);
    }
  };

  // Status transitions: launch and finish (not replayed when a finished page is reopened).
  const previousStatus = useRef(status);
  useEffect(() => {
    const prev = previousStatus.current;
    previousStatus.current = status;
    if (prev === status) return;
    if (status === 'live' && resumingRef.current !== null) {
      const ms = resumingRef.current;
      resumingRef.current = null;
      const left = spokenRemaining('live', Math.ceil(ms / 1000)).replace('Attention hackers. ', '');
      notify('launch', `TIMER RESUMED AT ${clockText(ms)}`, `Timer resumed. ${left}`);
      return;
    }
    if (status === 'live' && prev === 'idle') notify('launch', 'LET THE HACKING BEGIN', SPOKEN.launch);
    if (status === 'completed' && prev === 'live') {
      startFinale();
      log('complete', 0);
      notify('complete', 'TIME IS UP', SPOKEN.complete);
    }
  }, [status, flare, notify, log, startFinale]);

  // Time reminders: fire when the clock passes a milestone during this session (never on page load).
  const totalSeconds = Math.ceil(remaining / 1000);
  const previousSeconds = useRef(null);
  useEffect(() => {
    const prev = previousSeconds.current;
    previousSeconds.current = status === 'live' ? totalSeconds : null;
    if (adjustedRef.current) { adjustedRef.current = false; return; }
    if (status !== 'live' || prev === null || totalSeconds >= prev) return;
    if (totalSeconds <= 10) {
      // Spoken final countdown: 10, 9, … 1.
      remind(totalSeconds <= 3 ? 'final' : 'tick', String(totalSeconds));
      return;
    }
    const mark = crossedMilestone(prev, totalSeconds);
    if (mark !== null) {
      const { title, speech } = reminderFor(mark);
      notify('reminder', title, speech);
    }
  }, [status, totalSeconds, remind, notify]);

  // "M" toggles mute from anywhere (ignored while typing or with modifier keys).
  useEffect(() => {
    const onKey = (event) => {
      if (event.key.toLowerCase() !== 'm' || event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
      if (event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable]')) return;
      toggleMute();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggleMute]);

  const testSound = () => remind('reminder', SPOKEN.test);

  const statusClass = status === 'completed' ? 'is-complete' : `is-${status}`;
  const showSoundHint = !audio.muted && !audio.unlocked && gate === 'hidden' && status === 'live';

  return (
    <div className={`app ${statusClass}${audio.muted ? ' is-muted' : ''}`}>
      <div className="backdrop" aria-hidden="true">
        <span className="glow glow--orange" />
        <span className="glow glow--red" />
        <span className="grid" />
      </div>
      <Particles />
      <SideDecor />

      <main className={revealing ? 'stage is-revealing' : 'stage'} inert={gate !== 'hidden' || finale !== null}>
        <TopBar muted={audio.muted} onToggleMute={toggleMute} onOpenVoice={() => setVoiceOpen(true)} onOpenTimer={() => setTimerOpen(true)} showReset={launchedAt !== null} onReset={handleReset} />
        <section className="hero" id="home" aria-labelledby="event-title">
          <EventIntro />
          <CountdownPanel ref={panelRef} status={status} remaining={remaining} elapsed={elapsed} durationMs={DURATION_MS} />
          <BottomRow />
        </section>
        <Footer />
      </main>

      {gate !== 'hidden' && (
        <LaunchScreen
          phase={gate}
          onLaunch={handleLaunch}
          muted={audio.muted}
          onToggleMute={toggleMute}
          onTestSound={testSound}
          onOpenVoice={() => setVoiceOpen(true)}
          onOpenTimer={() => setTimerOpen(true)}
        />
      )}

      {finale && <Finale phase={finale} onSkip={() => { if (finale === 'shown') endFinale(); }} />}

      <VoiceSettings
        open={voiceOpen}
        onClose={() => setVoiceOpen(false)}
        voices={audio.voices}
        activeVoice={audio.activeVoice}
        settings={audio.voiceSettings}
        onChange={audio.updateVoiceSettings}
        onReset={audio.resetVoiceSettings}
        onPreview={audio.previewVoice}
        onStop={audio.stopSpeaking}
        getSample={() => spokenRemaining(status, totalSeconds)}
      />

      <TimerControl
        open={timerOpen}
        onClose={() => setTimerOpen(false)}
        status={status}
        remaining={remaining}
        durationMs={DURATION_MS}
        history={timerHistory.history}
        onApply={applyRemaining}
        onClearHistory={timerHistory.clear}
      />

      {toast && (
        <div className="reminder-toast" key={toast.id} aria-hidden="true">
          <span className="reminder-toast-icon"><BellIcon /></span>
          <span>{toast.title}</span>
        </div>
      )}

      {showSoundHint && (
        <button className="sound-hint" type="button" onClick={audio.unlock}>
          <SoundIcon />
          <span>Click anywhere to enable voice reminders</span>
        </button>
      )}

      {flareKey > 0 && <div key={flareKey} className="completion-flare active" aria-hidden="true" />}
      <div className="sr-only" aria-live="polite" aria-atomic="true">{announcement}</div>
    </div>
  );
}
