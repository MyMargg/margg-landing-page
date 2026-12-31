// New Year look for the Margg logo: the arrow at the top of the mark launches the crackers, and "2027" is drawn as
// folded ribbons like the mark. The logo itself is not changed, and only its own purples and white are used.
// The same two files are in student-web, tutor-dashboard, margg-admin-dashboard, margg-landing-page and the beta
// dashboard: keep them identical. From 1 February 2027 every app shows the plain logo again by itself.
import React, { useId, useState } from "react";
import "./newYear.css";

export const isNewYear = Date.now() < Date.parse("2027-02-01T00:00:00+05:30");

// A burst: tapered sparks, every second one shorter with a loose dot beyond it. `w`: half the width of a spark's round end.
const Burst = ({ x = 0, y = 0, count, start = 0, step, from, to, w, delay }) => (
  <g transform={`translate(${x} ${y})`}>
    <g className="ny-burst" style={{ "--ny-delay": `${delay}s` }}>
      {Array.from({ length: count }, (_, i) => {
        const end = (i % 2 ? to * 0.68 : to) - w;
        return (
          <g key={i} transform={`rotate(${start + i * step})`} className={`ny-spark ny-spark--${i % 2 ? 1 : i % 4}`}>
            <path d={`M${from} 0L${end} ${-w}A${w} ${w} 0 0 1 ${end} ${w}Z`} />
            {i % 2 === 1 && <circle cx={to * 0.92} r={w * 0.85} />}
          </g>
        );
      })}
    </g>
  </g>
);

/** Puts the crackers on the mark. `tipX`, `tipY`: where the arrow's tip is in the image. `span`: how wide the crackers are, against the image. */
export function NewYearMark({ children, span = "125%", tipX = "75%", tipY = "5%", dark = false }) {
  const [plays, setPlays] = useState(0); // pointing at the logo plays it again
  if (!isNewYear) return children;
  return (
    <span className={`ny ny-mark${dark ? " ny--dark" : ""}`} onPointerEnter={() => setPlays((n) => n + 1)}>
      <span key={`mark-${plays}`} className="ny-lift">{children}</span>
      <svg key={plays} className="ny-sky" viewBox="-50 -50 100 100" style={{ left: tipX, top: tipY, width: span }} aria-hidden="true">
        <path className="ny-trail" pathLength="1" d="M0 26L0 -4" />
        <Burst y={-3} count={9} start={-166} step={19} from={8} to={38} w={2.3} delay={0.45} />
        <Burst x={-55} y={-3} count={8} start={-90} step={45} from={3} to={15} w={1.7} delay={1} />
      </svg>
    </span>
  );
}

const DIGITS = [
  ["M2.6 7A4.4 4.4 0 0 1 11.4 7C11.4 10 8.5 12.2 2.9 18.6", "M2.9 18.6H11.6"],
  ["M7 2.6A4.4 4.4 0 0 0 2.6 7V14.2A4.4 4.4 0 0 0 7 18.6", "M7 18.6A4.4 4.4 0 0 0 11.4 14.2V7A4.4 4.4 0 0 0 7 2.6"],
  null, // the same 2 again
  ["M11.4 2.7L5.6 18.6", "M2.6 2.7H11.4"],
];
DIGITS[2] = DIGITS[0];

/** "2027" as folded ribbons. Set `--ny-height` to match the capitals of the wordmark beside it. */
export function NewYear2027({ className = "", dark = false }) {
  const id = useId();
  const [plays, setPlays] = useState(0);
  if (!isNewYear) return null;
  return (
    <svg key={plays} className={`ny ny-2027${dark ? " ny--dark" : ""} ${className}`} viewBox="0 0 64 21.2"
      role="img" aria-label="Happy New Year 2027" onPointerEnter={() => setPlays((n) => n + 1)}>
      <defs>
        <linearGradient id={`${id}a`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="14" y2="21"><stop className="ny-stop-1" /><stop offset="1" className="ny-stop-2" /></linearGradient>
        <linearGradient id={`${id}b`} gradientUnits="userSpaceOnUse" x1="0" y1="21" x2="14" y2="0"><stop className="ny-stop-3" /><stop offset="1" className="ny-stop-2" /></linearGradient>
      </defs>
      {DIGITS.map(([front, fold], i) => (
        <g key={i} transform={`translate(${i * 16.6} 0)`} className="ny-digit" style={{ "--ny-delay": `${0.7 + i * 0.14}s` }}>
          <path pathLength="1" d={fold} stroke={`url(#${id}b)`} />
          <path pathLength="1" d={front} stroke={`url(#${id}a)`} />
        </g>
      ))}
      <Burst x={71} y={-5} count={8} start={-90} step={45} from={1.8} to={8.6} w={0.95} delay={1.5} />
    </svg>
  );
}
