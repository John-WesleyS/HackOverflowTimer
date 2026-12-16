import { useMemo } from 'react';
import { TECH_STACK } from '../techStack.jsx';

// Nine parallel lanes across the diagonal, visited in a scattered order so that
// consecutive logos never share a line or sit next to each other.
const LANE_ORDER = [0, 5, 2, 7, 4, 8, 1, 6, 3];
const LANE_GAP = 8; // vmin between lanes
const ICON_GAP_MS = 200; // one logo after another
const FIRST_ICON_MS = 450;

/**
 * Tech-stack logos rolling one after another from the bottom-left corner to the top-right corner,
 * each on its own diagonal line.
 */
export default function TechRoll() {
  const items = useMemo(() => TECH_STACK.map((tech, i) => {
    const lane = LANE_ORDER[i % LANE_ORDER.length] - 4; // -4 … 4
    return {
      tech,
      offset: lane * LANE_GAP + (Math.random() * 3 - 1.5), // vmin, perpendicular to the path
      delay: FIRST_ICON_MS + i * ICON_GAP_MS,              // ms, strictly one after another
      duration: 4200 + Math.random() * 600,                // ms (slow enough to see every logo)
      size: 62 + Math.round(Math.random() * 26),  // px
      spin: (Math.random() < 0.5 ? 1 : 1.5) * 360 // deg, a gentle roll
    };
  }), []);

  return (
    <div className="tech-roll" aria-hidden="true">
      {items.map(({ tech, offset, delay, duration, size, spin }) => (
        <span
          key={tech.title}
          className="tech-icon"
          title={tech.title}
          style={{ '--o': `${offset}vmin`, '--d': `${delay}ms`, '--t': `${duration}ms`, '--s': `${size}px`, '--spin': `${spin}deg` }}
        >
          <svg viewBox="0 0 24 24">{tech.render()}</svg>
        </span>
      ))}
    </div>
  );
}
