import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

const MUTE_KEY = 'hackoverflow-2k26:muted';
const VOICE_KEY = 'hackoverflow-2k26:voice';

/** Default voice tone. voiceURI '' means "pick the best English voice automatically". */
export const VOICE_DEFAULTS = Object.freeze({ voiceURI: '', pitch: 1, rate: 0.95, volume: 1 });

/** One-click tone presets shown in the voice settings panel. */
export const VOICE_PRESETS = Object.freeze([
  { name: 'Announcer', pitch: 0.8, rate: 0.9 },
  { name: 'Natural', pitch: 1, rate: 0.95 },
  { name: 'Energetic', pitch: 1.25, rate: 1.1 },
  { name: 'Calm', pitch: 0.95, rate: 0.8 }
]);

// [frequency Hz, start offset s, length s, optional end frequency for a sweep] for each note.
const SEQUENCES = {
  liftoff: [[110, 0.3, 2.4, 900], [165, 0.35, 2.4, 1350], [523, 2.6, 0.25], [784, 2.72, 0.25], [1046, 2.84, 0.7]],
  launch: [[523, 0, 0.3], [659, 0.16, 0.3], [784, 0.32, 0.3], [1046, 0.48, 0.8]],
  reminder: [[880, 0, 0.45], [660, 0.38, 0.45], [880, 0.76, 0.7]],
  tick: [[740, 0, 0.14]],
  final: [[988, 0, 0.22]],
  complete: [[523, 0, 0.35], [659, 0.22, 0.35], [784, 0.44, 0.35], [1046, 0.66, 1.1], [784, 0.66, 1.1]]
};

function readMuted() {
  try { return localStorage.getItem(MUTE_KEY) === '1'; } catch { return false; }
}
function writeMuted(value) {
  try { localStorage.setItem(MUTE_KEY, value ? '1' : '0'); } catch { /* not persisted */ }
}

const clamp = (value, min, max, fallback) => (Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback);

function readVoiceSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(VOICE_KEY) || '{}');
    return {
      voiceURI: typeof saved.voiceURI === 'string' ? saved.voiceURI : VOICE_DEFAULTS.voiceURI,
      pitch: clamp(saved.pitch, 0.5, 2, VOICE_DEFAULTS.pitch),
      rate: clamp(saved.rate, 0.5, 2, VOICE_DEFAULTS.rate),
      volume: clamp(saved.volume, 0, 1, VOICE_DEFAULTS.volume)
    };
  } catch {
    return { ...VOICE_DEFAULTS };
  }
}
function writeVoiceSettings(settings) {
  try { localStorage.setItem(VOICE_KEY, JSON.stringify(settings)); } catch { /* not persisted */ }
}

/** Best automatic choice: Indian English, then a high-quality English voice, then any English voice. */
function autoVoice(voices) {
  return voices.find((v) => /en[-_]IN/i.test(v.lang))
    || voices.find((v) => /^en/i.test(v.lang) && /google|natural|online/i.test(v.name))
    || voices.find((v) => /^en/i.test(v.lang))
    || voices[0]
    || null;
}

/**
 * Loud chimes (Web Audio) plus spoken reminders (Speech Synthesis), with a persistent mute
 * and adjustable voice tone. Browsers only allow audio after a user gesture, so the first
 * click or key press anywhere unlocks it.
 */
export function useAudio() {
  const [muted, setMuted] = useState(readMuted);
  const [unlocked, setUnlocked] = useState(false);
  const [voices, setVoices] = useState([]);
  const [voiceSettings, setVoiceSettings] = useState(readVoiceSettings);
  const mutedRef = useRef(muted);
  const settingsRef = useRef(voiceSettings);
  const voiceRef = useRef(null);
  const ctxRef = useRef(null);
  const masterRef = useRef(null);
  const speechTimer = useRef(0);

  // Installed voices load asynchronously in most browsers.
  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth) return undefined;
    const update = () => {
      const list = synth.getVoices().slice().sort((a, b) => {
        const enA = /^en/i.test(a.lang) ? 0 : 1;
        const enB = /^en/i.test(b.lang) ? 0 : 1;
        return enA - enB || a.lang.localeCompare(b.lang) || a.name.localeCompare(b.name);
      });
      setVoices(list);
    };
    update();
    synth.addEventListener?.('voiceschanged', update);
    return () => synth.removeEventListener?.('voiceschanged', update);
  }, []);

  // The voice actually used: the chosen one if it is installed here, otherwise the automatic pick.
  const activeVoice = useMemo(
    () => voices.find((v) => v.voiceURI === voiceSettings.voiceURI) || autoVoice(voices),
    [voices, voiceSettings.voiceURI]
  );
  useEffect(() => { voiceRef.current = activeVoice; }, [activeVoice]);

  const updateVoiceSettings = useCallback((patch) => {
    const next = { ...settingsRef.current, ...patch };
    settingsRef.current = next;
    setVoiceSettings(next);
    writeVoiceSettings(next);
  }, []);

  const resetVoiceSettings = useCallback(() => updateVoiceSettings({ ...VOICE_DEFAULTS }), [updateVoiceSettings]);

  const unlock = useCallback(() => {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!ctxRef.current) {
        const ctx = new Ctx();
        const compressor = ctx.createDynamicsCompressor(); // keeps loud layered tones from clipping
        const master = ctx.createGain();
        master.gain.value = 1;
        master.connect(compressor).connect(ctx.destination);
        ctxRef.current = ctx;
        masterRef.current = master;
      }
      const ctx = ctxRef.current;
      if (ctx.state === 'running') setUnlocked(true);
      else ctx.resume().then(() => setUnlocked(ctx.state === 'running')).catch(() => {});
    } catch { /* audio unavailable */ }
  }, []);

  // The first interaction anywhere on the page unlocks audio (needed again after every reload).
  useEffect(() => {
    if (unlocked) return undefined;
    const onGesture = () => unlock();
    window.addEventListener('pointerdown', onGesture, true);
    window.addEventListener('keydown', onGesture, true);
    return () => {
      window.removeEventListener('pointerdown', onGesture, true);
      window.removeEventListener('keydown', onGesture, true);
    };
  }, [unlocked, unlock]);

  const play = useCallback((kind) => {
    const ctx = ctxRef.current;
    const out = masterRef.current;
    const notes = SEQUENCES[kind];
    if (mutedRef.current || !ctx || !out || !notes) return;
    try {
      const start = ctx.currentTime + 0.03;
      const peak = kind === 'tick' ? 0.45 : 0.7;
      for (const [freq, offset, length, endFreq] of notes) {
        // A bright triangle wave plus a softer octave above, so it carries across a hall.
        for (const [type, mult, level] of [['triangle', 1, 1], ['sine', 2, 0.3]]) {
          const t = start + offset;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(freq * mult, t);
          if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq * mult, t + length); // rising whoosh
          gain.gain.setValueAtTime(0.0001, t);
          gain.gain.exponentialRampToValueAtTime(peak * level, t + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
          osc.connect(gain).connect(out);
          osc.start(t);
          osc.stop(t + length + 0.05);
        }
      }
    } catch { /* sound never interrupts the countdown */ }
  }, []);

  /**
   * Speak with the current voice settings. `force` ignores mute (used by Preview).
   * `voiceOverride` / `langOverride` let the preview read other languages.
   */
  const speak = useCallback((text, delayMs = 0, force = false, voiceOverride = null, langOverride = null) => {
    const synth = window.speechSynthesis;
    if ((mutedRef.current && !force) || !synth || !window.SpeechSynthesisUtterance) return;
    clearTimeout(speechTimer.current);
    const run = () => {
      if (mutedRef.current && !force) return;
      synth.cancel();
      const { pitch, rate, volume } = settingsRef.current;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.pitch = pitch;
      utterance.rate = rate;
      utterance.volume = volume;
      const voice = voiceOverride || (langOverride ? null : voiceRef.current);
      if (voice) { utterance.voice = voice; utterance.lang = voice.lang; } else utterance.lang = langOverride || 'en-IN';
      synth.speak(utterance);
    };
    if (delayMs > 0) speechTimer.current = setTimeout(run, delayMs);
    else run();
  }, []);

  /** Chime first, then the voice once the chime has rung out. */
  const remind = useCallback((kind, text) => {
    play(kind);
    if (text) speak(text, kind === 'tick' || kind === 'final' ? 0 : 1300);
  }, [play, speak]);

  /** Speak a sample with the current settings, even while muted. Optional voice/lang for other languages. */
  const previewVoice = useCallback((text, voice = null, lang = null) => {
    unlock();
    speak(text, 0, true, voice, lang);
  }, [unlock, speak]);

  const stopSpeaking = useCallback(() => {
    clearTimeout(speechTimer.current);
    window.speechSynthesis?.cancel();
  }, []);

  const toggleMute = useCallback(() => {
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMuted(next);
    writeMuted(next);
    if (next) {
      clearTimeout(speechTimer.current);
      window.speechSynthesis?.cancel();
    } else {
      unlock();
      play('tick');
    }
  }, [unlock, play]);

  return {
    muted, unlocked, toggleMute, remind, unlock,
    voices, activeVoice, voiceSettings, updateVoiceSettings, resetVoiceSettings, previewVoice, stopSpeaking
  };
}
