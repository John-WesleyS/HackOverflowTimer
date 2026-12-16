import { CalendarIcon, PinIcon } from './Icons.jsx';

export default function EventIntro() {
  return (
    <div className="event-intro">
      <p className="eyebrow"><span className="eyebrow-line" />S.R.K.R CODING CLUB<span className="eyebrow-line" /></p>
      <h1 id="event-title">HACKOVERFLOW<span className="accent">-2k26</span></h1>
      <p className="tagline">Build boldly. Break boundaries. <span>Code the future.</span></p>
      <div className="event-meta">
        <span className="meta-chip"><CalendarIcon /><span>18 — 19 DECEMBER 2026</span></span>
        <span className="meta-chip"><PinIcon /><span>S.R.K.R ENGINEERING COLLEGE, BHIMAVARAM</span></span>
      </div>
    </div>
  );
}
