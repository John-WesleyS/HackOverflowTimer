import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '../config.js';

// A student avatar who now and then peeks up from behind the seconds tile,
// looks down at the running seconds, blinks, and ducks back.
const FIRST_PEEK_MS = 6000;
const PEEK_MS = 5200; // must match the peek-* animation length in styles.css
const GAP_MIN_MS = 14000;
const GAP_MAX_MS = 26000;

export default function Peeker({ active }) {
  const [peekId, setPeekId] = useState(0);

  useEffect(() => {
    if (!active || prefersReducedMotion()) { setPeekId(0); return undefined; }
    let timer = 0;
    const schedule = (delay) => {
      timer = setTimeout(() => {
        // Don't peek into a hidden tab; try again later.
        if (document.hidden) { schedule(GAP_MIN_MS); return; }
        setPeekId(Date.now());
        timer = setTimeout(() => {
          setPeekId(0);
          schedule(GAP_MIN_MS + Math.random() * (GAP_MAX_MS - GAP_MIN_MS));
        }, PEEK_MS);
      }, delay);
    };
    schedule(FIRST_PEEK_MS);
    return () => clearTimeout(timer);
  }, [active]);

  const cls = peekId ? ' is-peeking' : '';
  return (
    <>
      <span className={`peeker${cls}`} key={`head${peekId}`} aria-hidden="true">
        <svg viewBox="0 0 80 80">
          {/* headphone band */}
          <path d="M12 44C12 20 26 8 40 8s28 12 28 36" fill="none" stroke="#e0261b" strokeWidth="5" strokeLinecap="round" />
          {/* ears */}
          <circle cx="16" cy="46" r="6" fill="#d9976b" />
          <circle cx="64" cy="46" r="6" fill="#d9976b" />
          {/* face */}
          <ellipse cx="40" cy="46" rx="24" ry="26" fill="#e7b08a" />
          {/* hair */}
          <path d="M15 42C13 20 28 11 41 12c15 0 26 10 24 30-4-9-11-14-19-14 2 3 2 6 0 8-6-6-15-9-23-6-4 2-7 6-8 12Z" fill="#2a1209" />
          {/* headphone cups */}
          <rect x="7" y="37" width="10" height="17" rx="4" fill="#ff6a13" />
          <rect x="63" y="37" width="10" height="17" rx="4" fill="#ff6a13" />
          {/* eyebrows */}
          <path className="peek-brows" d="M25 36q5-3 10 0M45 36q5-3 10 0" fill="none" stroke="#2a1209" strokeWidth="2.2" strokeLinecap="round" />
          {/* eyes */}
          <ellipse cx="30" cy="45" rx="5.5" ry="6" fill="#fff" />
          <ellipse cx="50" cy="45" rx="5.5" ry="6" fill="#fff" />
          <g className="peek-pupils">
            <circle cx="30" cy="45" r="3" fill="#2a1209" />
            <circle cx="50" cy="45" r="3" fill="#2a1209" />
            <circle cx="31.2" cy="43.8" r="1" fill="#fff" />
            <circle cx="51.2" cy="43.8" r="1" fill="#fff" />
          </g>
          <g className="peek-lids">
            <ellipse cx="30" cy="45" rx="6" ry="6.5" fill="#e7b08a" />
            <ellipse cx="50" cy="45" rx="6" ry="6.5" fill="#e7b08a" />
          </g>
          {/* cheeks and mouth */}
          <circle cx="22" cy="55" r="3.5" fill="#ff8a6a" opacity=".35" />
          <circle cx="58" cy="55" r="3.5" fill="#ff8a6a" opacity=".35" />
          <path className="peek-mouth" d="M34 58q6 5 12 0" fill="none" stroke="#7a2e14" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </span>
      <span className={`peek-hands${cls}`} key={`hands${peekId}`} aria-hidden="true">
        <svg viewBox="0 0 20 12"><rect x="1" y="1" width="18" height="11" rx="5.5" fill="#e7b08a" /><path d="M7 2v5M10.5 2v5M14 2v5" stroke="#c98a62" strokeWidth="1.2" strokeLinecap="round" /></svg>
        <svg viewBox="0 0 20 12"><rect x="1" y="1" width="18" height="11" rx="5.5" fill="#e7b08a" /><path d="M6 2v5M9.5 2v5M13 2v5" stroke="#c98a62" strokeWidth="1.2" strokeLinecap="round" /></svg>
      </span>
    </>
  );
}
