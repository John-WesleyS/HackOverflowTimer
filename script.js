/* Configure the one shared public schedule here. Use an ISO timestamp with its UTC offset. */
const CONFIG = Object.freeze({
  eventTitle: 'HACKOVERFLOW-2k26',
  clubName: 'S.R.K.R Coding Club',
  tagline: 'Build boldly. Break boundaries. Code the future.',
  // Official event start: 10:00 AM IST, 18 Dec 2026.
  startTimestamp: '2026-12-18T10:00:00+05:30',
  durationHours: 24,
  completionMessage: 'The next chapter starts now. Thank you for building with us.',
  posterPath: 'assets/hackoverflow-poster.jpeg',
  colors: { navy: '#041326', blue: '#58c9ff', gold: '#f6c56f' }
});

(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const elements = {
    hours: $('hours'), minutes: $('minutes'), seconds: $('seconds'), status: $('eventStatus'),
    statusText: $('eventStatus')?.querySelector('span:last-child'), label: $('timerLabel'), caption: $('timerCaption'),
    progressLabel: $('progressLabel'), progressValue: $('progressValue'), progressBar: $('progressBar'),
    progressRing: $('progressRing'), timer: document.querySelector('[role="timer"]'), announcement: $('announcement'),
    sound: $('soundButton'), fullscreen: $('fullscreenButton'), flare: $('completionFlare'), canvas: $('particles'), schedule: $('scheduleText'), panel: $('countdownPanel')
  };
  const start = Date.parse(CONFIG.startTimestamp);
  const durationMs = Number(CONFIG.durationHours) * 60 * 60 * 1000;
  const end = start + durationMs;
  const circumference = 2 * Math.PI * Math.sqrt((270 * 270 + 128 * 128) / 2);
  let previousValues = ['', '', ''];
  let previousStatus = '';
  let completedOnce = false;
  let soundEnabled = false;
  let audioContext = null;
  let previousSecond = null;
  let animationFrame = 0;
  let timerTimeout = 0;
  let particles = [];
  let particleCtx = null;
  let lastFrame = 0;
  let lastAnnouncementMinute = -1;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function setFallback(message) {
    if (elements.label) elements.label.textContent = 'SCHEDULE UNAVAILABLE';
    if (elements.hours) elements.hours.textContent = '--';
    if (elements.minutes) elements.minutes.textContent = '--';
    if (elements.seconds) elements.seconds.textContent = '--';
    if (elements.caption) elements.caption.textContent = message;
    if (elements.statusText) elements.statusText.textContent = 'CHECK SCHEDULE';
  }

  function updateDigit(node, value, index) {
    if (!node || previousValues[index] === value) return;
    node.textContent = value;
    node.classList.remove('tick');
    void node.offsetWidth;
    node.classList.add('tick');
    previousValues[index] = value;
  }

  function announceStatus(status, remaining) {
    if (status !== previousStatus) {
      previousStatus = status;
      const text = status === 'live' ? 'HACKOVERFLOW-2k26 has started.' : status === 'completed' ? CONFIG.completionMessage : 'HACKOVERFLOW-2k26 is upcoming.';
      if (elements.announcement) elements.announcement.textContent = text;
    }
    if (status === 'live') {
      const minute = Math.ceil(remaining / 60000);
      if (minute <= 10 && minute > 0 && minute !== lastAnnouncementMinute) {
        lastAnnouncementMinute = minute;
        if (elements.announcement) elements.announcement.textContent = `${minute} minute${minute === 1 ? '' : 's'} remaining.`;
      }
    }
  }

  function setStatus(status) {
    if (!elements.status || !elements.statusText) return;
    elements.status.classList.toggle('is-live', status === 'live');
    elements.status.classList.toggle('is-complete', status === 'completed');
    elements.statusText.textContent = status === 'live' ? 'LIVE NOW' : status === 'completed' ? 'COMPLETED' : 'UPCOMING';
  }

  function updateProgress(elapsed) {
    const ratio = Math.max(0, Math.min(1, elapsed / durationMs));
    if (elements.progressBar) elements.progressBar.style.width = `${ratio * 100}%`;
    if (elements.progressRing) elements.progressRing.style.strokeDashoffset = `${circumference * (1 - ratio)}`;
    if (elements.progressValue) elements.progressValue.textContent = `${Math.floor(ratio * 100)}%`;
  }

  function playTone(frequency, length, delay = 0) {
    if (!soundEnabled || !audioContext) return;
    try {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, audioContext.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.06, audioContext.currentTime + delay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + delay + length);
      oscillator.connect(gain).connect(audioContext.destination);
      oscillator.start(audioContext.currentTime + delay);
      oscillator.stop(audioContext.currentTime + delay + length + 0.03);
    } catch (_) { /* Audio is optional; blocked audio never interrupts the countdown. */ }
  }

  function celebrate() {
    if (completedOnce) return;
    completedOnce = true;
    if (elements.flare && !reducedMotion) {
      elements.flare.classList.remove('active');
      void elements.flare.offsetWidth;
      elements.flare.classList.add('active');
    }
    playTone(660, .35);
    playTone(880, .48, .14);
    if (elements.caption) elements.caption.textContent = CONFIG.completionMessage;
  }

  function render(now) {
    if (!Number.isFinite(start) || !Number.isFinite(durationMs) || durationMs <= 0 || !Number.isFinite(end)) {
      setFallback('Please check the event schedule configuration.');
      return;
    }
    const current = Date.now();
    let status;
    let remaining;
    if (current < start) {
      status = 'upcoming';
      remaining = start - current;
      if (elements.label) elements.label.textContent = 'EVENT BEGINS IN';
      if (elements.caption) elements.caption.textContent = 'UNTIL THE FIRST LINE OF CODE';
      if (elements.progressLabel) elements.progressLabel.textContent = 'THE COUNTDOWN IS LOCKED IN';
      updateProgress(0);
    } else if (current < end) {
      status = 'live';
      remaining = end - current;
      if (elements.label) elements.label.textContent = remaining <= 10 * 60 * 1000 ? 'FINAL COUNTDOWN' : 'TIME LEFT TO BUILD';
      if (elements.caption) elements.caption.textContent = remaining <= 10 * 60 * 1000 ? 'MAKE EVERY SECOND COUNT' : 'THE BUILD IS UNDERWAY';
      if (elements.progressLabel) elements.progressLabel.textContent = 'EVENT PROGRESS';
      updateProgress(current - start);
    } else {
      status = 'completed';
      remaining = 0;
      if (elements.label) elements.label.textContent = 'EVENT COMPLETE';
      if (elements.progressLabel) elements.progressLabel.textContent = '24 HOURS. INFINITE POSSIBILITIES.';
      updateProgress(durationMs);
      celebrate();
    }
    setStatus(status);
    if (elements.panel) {
      elements.panel.classList.toggle('is-final-hour', status === 'live' && remaining <= 60 * 60 * 1000);
      elements.panel.classList.toggle('is-final-ten', status === 'live' && remaining <= 10 * 60 * 1000);
      elements.panel.classList.toggle('is-final-minute', status === 'live' && remaining <= 60 * 1000);
      elements.panel.classList.toggle('is-final-seconds', status === 'live' && remaining <= 10 * 1000);
    }
    announceStatus(status, remaining);

    const wholeSeconds = Math.max(0, Math.ceil(remaining / 1000));
    const hours = String(Math.floor(wholeSeconds / 3600)).padStart(2, '0');
    const minutes = String(Math.floor((wholeSeconds % 3600) / 60)).padStart(2, '0');
    const seconds = String(wholeSeconds % 60).padStart(2, '0');
    updateDigit(elements.hours, hours, 0);
    updateDigit(elements.minutes, minutes, 1);
    updateDigit(elements.seconds, seconds, 2);
    if (elements.timer) elements.timer.setAttribute('aria-label', `${hours} hours, ${minutes} minutes, ${seconds} seconds ${status === 'upcoming' ? 'until the event begins' : status === 'live' ? 'remaining in the event' : 'event completed'}`);

    if (status === 'live' && previousSecond !== wholeSeconds) {
      if (wholeSeconds <= 10 && wholeSeconds > 0) playTone(wholeSeconds <= 3 ? 740 : 520, .1);
      previousSecond = wholeSeconds;
    }
    // A short timeout recalculates from Date.now; missed callbacks never accumulate drift.
    if (status !== 'completed') timerTimeout = window.setTimeout(() => { animationFrame = requestAnimationFrame(render); }, 200);
  }

  function formatSchedule() {
    try {
      const formatter = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Kolkata' });
      return `${formatter.format(start).toUpperCase()} — ${formatter.format(end).toUpperCase()} IST`;
    } catch (_) { return '18 DEC · 10:00 — 19 DEC · 10:00 IST'; }
  }

  function attachControls() {
    elements.sound?.addEventListener('click', async () => {
      soundEnabled = !soundEnabled;
      document.body.classList.toggle('sound-enabled', soundEnabled);
      elements.sound.setAttribute('aria-pressed', String(soundEnabled));
      elements.sound.setAttribute('aria-label', soundEnabled ? 'Disable countdown sounds' : 'Enable countdown sounds');
      elements.sound.title = soundEnabled ? 'Disable countdown sounds' : 'Enable countdown sounds';
      if (soundEnabled) {
        try {
          const AudioContextClass = window.AudioContext || window.webkitAudioContext;
          if (AudioContextClass) { audioContext ||= new AudioContextClass(); await audioContext.resume(); playTone(520, .09); }
          else soundEnabled = false;
        } catch (_) { soundEnabled = false; }
        if (!soundEnabled) document.body.classList.remove('sound-enabled');
      }
    });
    elements.fullscreen?.addEventListener('click', async () => {
      try {
        if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
        else await document.exitFullscreen();
      } catch (_) { /* Fullscreen can be unavailable in embedded browsers. */ }
    });
    document.addEventListener('fullscreenchange', () => {
      const active = Boolean(document.fullscreenElement);
      elements.fullscreen?.setAttribute('aria-label', active ? 'Exit fullscreen' : 'Enter fullscreen');
      if (elements.fullscreen) elements.fullscreen.title = active ? 'Exit fullscreen' : 'Enter fullscreen';
    });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        clearTimeout(timerTimeout);
        cancelAnimationFrame(animationFrame);
        render();
      }
    });
  }

  function setupParticles() {
    const canvas = elements.canvas;
    if (!canvas || reducedMotion) return;
    particleCtx = canvas.getContext('2d');
    if (!particleCtx) return;
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(innerWidth * ratio);
      canvas.height = Math.floor(innerHeight * ratio);
      particleCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.min(56, Math.max(18, Math.floor(innerWidth * innerHeight / 24000)));
      particles = Array.from({ length: count }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: .5 + Math.random() * 1.2, speed: .08 + Math.random() * .18, alpha: .18 + Math.random() * .48 }));
    };
    const draw = (time) => {
      if (document.hidden) { requestAnimationFrame(draw); return; }
      if (time - lastFrame > 35) {
        lastFrame = time;
        particleCtx.clearRect(0, 0, innerWidth, innerHeight);
        for (const p of particles) {
          p.y -= p.speed;
          if (p.y < -3) { p.y = innerHeight + 3; p.x = Math.random() * innerWidth; }
          particleCtx.beginPath(); particleCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          particleCtx.fillStyle = `rgba(124,198,239,${p.alpha})`; particleCtx.fill();
        }
      }
      requestAnimationFrame(draw);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });
    requestAnimationFrame(draw);
  }

  if (!elements.hours || !elements.minutes || !elements.seconds) return;
  if (!Number.isFinite(start) || !Number.isFinite(durationMs) || durationMs <= 0) {
    setFallback('Please check the event schedule configuration.');
    return;
  }
  if (elements.schedule) elements.schedule.textContent = formatSchedule();
  attachControls();
  setupParticles();
  render();
})();
