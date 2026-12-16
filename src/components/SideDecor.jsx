// Decoration for the empty space beside the timer: jiggling graduation caps.

const CAPS = [
  // x/y: desktop position (vw/vh from the side named); mx/my: position on small screens.
  { side: 'left', x: 6, y: 30, size: 52, delay: 0, mx: 6, my: 74 },
  { side: 'left', x: 13, y: 62, size: 38, delay: -0.7, mx: 42, my: 84 },
  { side: 'left', x: 4, y: 82, size: 30, delay: -1.3, mx: 14, my: 90 },
  { side: 'right', x: 7, y: 24, size: 44, delay: -0.4, mx: 24, my: 80 },
  { side: 'right', x: 12, y: 54, size: 56, delay: -1, mx: 36, my: 92 },
  { side: 'right', x: 5, y: 76, size: 34, delay: -1.6, mx: 78, my: 76 }
];

function Cap() {
  return (
    <svg viewBox="0 0 64 52" aria-hidden="true">
      <path d="M16 24v12c0 4 7.2 8 16 8s16-4 16-8V24l-16 7z" fill="#e0261b" />
      <path d="M32 6 2 19l30 13 30-13z" fill="#ff6a13" />
      <path d="M32 6 2 19l30 13 30-13z" fill="url(#cap-shine)" />
      <path d="M32 19 54 22v15" fill="none" stroke="#ffb347" strokeWidth="2" strokeLinecap="round" />
      <circle cx="54" cy="39" r="3.2" fill="#ffb347" />
      <ellipse cx="32" cy="19" rx="3" ry="1.6" fill="#ffd9b0" />
      <defs>
        <linearGradient id="cap-shine" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".35" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export default function SideDecor() {
  return (
    <div className="side-decor" aria-hidden="true">
      {CAPS.map((c, i) => (
        <span
          key={`cap${i}`}
          className="decor-cap"
          style={{ [c.side]: `${c.x}vw`, top: `${c.y}vh`, '--size': `${c.size}px`, '--mx': `${c.mx}vw`, '--my': `${c.my}vh`, animationDelay: `${c.delay}s` }}
        >
          <Cap />
        </span>
      ))}
    </div>
  );
}
