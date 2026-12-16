import { useMemo } from 'react';

// End-of-event celebration: blurred page, bouquet + "Congratulations!", confetti,
// and a hypercar that starts up and drives around before the final 00:00:00 is shown.
// Timings live in styles.css (.finale*); App removes this after FINALE_MS.

const CONFETTI_COLORS = ['#ff6a13', '#e0261b', '#ffb347', '#ffd166', '#ff8fa3', '#ffffff'];

function Car() {
  return (
    <svg className="car-svg" viewBox="0 0 360 112" aria-hidden="true">
      <defs>
        <linearGradient id="car-paint" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff8a2a" />
          <stop offset=".55" stopColor="#ff5a14" />
          <stop offset="1" stopColor="#c41d12" />
        </linearGradient>
        <linearGradient id="car-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4a2316" />
          <stop offset="1" stopColor="#1c0b05" />
        </linearGradient>
        <radialGradient id="car-beam" cx="0" cy=".5" r="1">
          <stop offset="0" stopColor="#fff6c8" stopOpacity=".9" />
          <stop offset="1" stopColor="#fff6c8" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* ground shadow */}
      <ellipse cx="182" cy="102" rx="160" ry="7" fill="rgba(60, 20, 5, .28)" />
      {/* headlight beam */}
      <path className="car-beam" d="M344 64 L420 44 L420 92 Z" fill="url(#car-beam)" />
      {/* rear wing */}
      <path d="M22 44 h40 l4 6 h-38 z" fill="#2a1209" />
      <path d="M40 50 v10" stroke="#2a1209" strokeWidth="4" />
      {/* body */}
      <path d="M18 80 C18 64 34 58 62 54 L118 36 C150 24 212 22 248 32 L306 48 C334 54 348 62 348 74 L348 84 C348 88 344 90 340 90 L28 90 C22 90 18 87 18 82 Z" fill="url(#car-paint)" />
      {/* glass */}
      <path d="M128 40 C152 30 204 28 234 35 L266 50 L138 52 Z" fill="url(#car-glass)" />
      <path d="M146 40 C166 34 190 33 206 35 L196 44 L150 46 Z" fill="#fff" opacity=".18" />
      {/* body line and side intake */}
      <path d="M40 66 C120 58 240 58 336 66" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="2" />
      <path d="M150 58 C136 62 134 78 150 84 L176 84 C164 78 164 64 176 58 Z" fill="#2a1209" opacity=".75" />
      {/* lights */}
      <path d="M332 58 L346 62 L346 68 L330 66 Z" fill="#fff6c8" />
      <rect x="18" y="64" width="9" height="6" rx="2" fill="#ff2a2a" />
      {/* wheels */}
      {[88, 280].map((x) => (
        <g key={x} className="car-wheel" style={{ transformOrigin: `${x}px 88px` }}>
          <circle cx={x} cy="88" r="21" fill="#1c0b05" />
          <circle cx={x} cy="88" r="13" fill="#d9d2cc" />
          <path d={`M${x} 76 V100 M${x - 12} 88 H${x + 12} M${x - 8.5} 79.5 L${x + 8.5} 96.5 M${x + 8.5} 79.5 L${x - 8.5} 96.5`} stroke="#7a6a60" strokeWidth="2.4" />
          <circle cx={x} cy="88" r="4" fill="#e0261b" />
        </g>
      ))}
    </svg>
  );
}

export default function Finale({ phase, onSkip }) {
  const confetti = useMemo(() => Array.from({ length: 40 }, (_, i) => ({
    left: Math.random() * 100,
    delay: Math.random() * 4,
    duration: 3.6 + Math.random() * 3,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    w: 6 + Math.random() * 6,
    spin: Math.random() > 0.5 ? 1 : -1
  })), []);

  return (
    <div className={`finale is-${phase}`} role="dialog" aria-modal="true" aria-labelledby="finale-title" onClick={onSkip}>
      <div className="finale-confetti" aria-hidden="true">
        {confetti.map((c, i) => (
          <span
            key={i}
            style={{ left: `${c.left}%`, width: `${c.w}px`, height: `${c.w * 1.6}px`, background: c.color, animationDelay: `${c.delay}s`, animationDuration: `${c.duration}s`, '--spin': c.spin }}
          />
        ))}
      </div>

      <div className="finale-card">
        <div className="finale-bouquet" aria-hidden="true">
          <span className="finale-spark finale-spark--a">✨</span>
          <span className="finale-flowers">💐</span>
          <span className="finale-spark finale-spark--b">✨</span>
        </div>
        <h2 className="finale-title" id="finale-title">Congratulations!</h2>
        <p className="finale-sub">24 hours of building — done. You all made it! 🎉</p>
        <p className="finale-brand">HACKOVERFLOW-2k26 · S.R.K.R CODING CLUB</p>
      </div>

      <div className="finale-car" aria-hidden="true">
        <div className="car-rev">
          <span className="car-puff car-puff--1" />
          <span className="car-puff car-puff--2" />
          <span className="car-puff car-puff--3" />
          <span className="car-speed" />
          <Car />
        </div>
      </div>

      <button className="finale-skip" type="button" onClick={onSkip}>Skip ›</button>
    </div>
  );
}
