// The streak's fire and ice, alive: layered SVG with slow loops (live-icons.css). Size them with a class.
import { useId } from "react";
import { useReducedMotion } from "motion/react";
import "./live-icons.css";

const OUTER = [
  "M33 4 C37 15 56 26 56 46 C56 60 45 69 32 69 C19 69 8 60 8 46 C8 35 13 25 18 21 C20 19.6 22 21 23 24 C24 27 25 28 26 26 C29 20 30 11 31 5 C31.4 3 32.4 2.6 33 4 Z",
  "M37 5 C38 17 57 27 56 46 C55.5 60 45 69 32 69 C19 69 8 60 8 46 C8 37 11 29 15 24 C17 22 20 22.5 21.5 25 C23 28 25 29 27 26 C31 20 34 13 35 6 C35.4 4 36.6 3.6 37 5 Z",
  "M30 2 C35 13 55 28 56 46 C56.5 60 45 69 32 69 C19 69 8 60 8 46 C8 34 15 23 20 18 C22 16.6 24 18 24.5 21 C25 24 25.5 25 26 23 C28 17 28 9 28 3 C28.4 1 29.4 0.8 30 2 Z",
];
const CORE = [
  "M33 33 C39 40 46 46 46 54 C46 62 40 67 32 67 C24 67 18 62 18 54 C18 46 27 40 31 33 C31.7 32 32.4 32 33 33 Z",
  "M30 31 C35 39 46 46 46 54 C46 62 40 67 32 67 C24 67 18 62 18 54 C18 46 26 40 28 31 C28.6 30 29.4 30 30 31 Z",
  "M36 32 C39 40 46 47 46 54 C46 62 40 67 32 67 C24 67 18 62 18 54 C18 47 29 41 34 32 C34.7 31 35.5 31 36 32 Z",
];
// `d` can't be animated from CSS in Safari, so the tips lick with SMIL.
const Lick = ({ shapes, dur }) => (
  <animate attributeName="d" dur={dur} repeatCount="indefinite" values={[...shapes, shapes[0]].join(";")}
    calcMode="spline" keyTimes="0;0.35;0.7;1" keySplines="0.45 0 0.55 1;0.45 0 0.55 1;0.45 0 0.55 1" />
);

/** `low`: today isn't done yet, so it smoulders. `rich`: moving tips and embers, for the big ones. */
export const LiveFlame = ({ className = "size-6", low = false, rich = false, label }) => {
  const id = useId();
  const move = !useReducedMotion() && rich;
  return (
    <svg viewBox="0 0 64 72" className={`live-icon ${low ? "live-flame-low" : ""} ${className}`} {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}>
      <defs>
        <linearGradient id={`${id}a`} x1="0.4" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor="#ff4b3a" /><stop offset="0.55" stopColor="#ff7a2f" /><stop offset="1" stopColor="#ffa04a" />
        </linearGradient>
        <linearGradient id={`${id}b`} x1="0.5" y1="0" x2="0.55" y2="1">
          <stop offset="0" stopColor="#ff9a2e" /><stop offset="0.6" stopColor="#ffcc3d" /><stop offset="1" stopColor="#fff0b0" />
        </linearGradient>
      </defs>
      {rich && !low && (
        <g fill="#ffc25c">
          <circle className="live-ember" cx="20" cy="30" r="1.7" />
          <circle className="live-ember" cx="46" cy="36" r="1.3" />
          <circle className="live-ember" cx="34" cy="22" r="1.5" />
        </g>
      )}
      <g className="live-flame-body">
        <path d={OUTER[0]} fill={`url(#${id}a)`}>{move && <Lick shapes={OUTER} dur={low ? "8s" : "5.2s"} />}</path>
        <path d="M18 27 C13 34 12 44 14 52" fill="none" stroke="#fff" strokeOpacity="0.28" strokeWidth="2.4" strokeLinecap="round" />
      </g>
      <g className="live-flame-core">
        <path d={CORE[0]} fill={`url(#${id}b)`}>{move && <Lick shapes={CORE} dur={low ? "7s" : "4.1s"} />}</path>
      </g>
    </svg>
  );
};

const ARM = "M32 32 V7 M32 15 L26 9.5 M32 15 L38 9.5 M32 23 L27 18.5 M32 23 L37 18.5";

export const LiveSnowflake = ({ className = "size-6", rich = false, label }) => (
  <svg viewBox="0 0 64 64" className={`live-icon ${className}`} {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}>
    {rich && (
      <g fill="#fff">
        <circle className="live-fleck" cx="14" cy="14" r="1.6" />
        <circle className="live-fleck" cx="50" cy="18" r="1.3" />
        <circle className="live-fleck" cx="32" cy="8" r="1.1" />
      </g>
    )}
    <g className="live-flake-spin" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      {/* keeps the spinning box square, so it turns about the centre */}
      <circle cx="32" cy="32" r="27" stroke="none" />
      {[0, 60, 120, 180, 240, 300].map((deg) => <path key={deg} d={ARM} style={{ transformBox: "view-box" }} transform={`rotate(${deg} 32 32)`} />)}
    </g>
    <circle className="live-flake-glint" cx="32" cy="32" r="4" fill="#fff" />
  </svg>
);
