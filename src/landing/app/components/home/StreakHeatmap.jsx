// libs
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { motion, useReducedMotion } from "motion/react";
import { PiFireDuotone } from "react-icons/pi";

// store / services
import { openStreaksOn } from "../../shims/store/appSlice";
import { getStreakCalendar } from "../../shims/services/rewards";

// 3D faces per activity level (0 none … 4 five+ activities): dark → lilac → pale lilac → peach → gold.
export const LEVEL_FACES = [
  { front: "rgba(12,2,40,0.34)", top: "rgba(255,255,255,0.13)", side: "rgba(12,2,40,0.5)" },
  { front: "#8a6ad8", top: "#b8a2ee", side: "#6a4cc0" },
  { front: "#c7b5ec", top: "#ece4fa", side: "#a28cd6" },
  { front: "#f8a57a", top: "#ffd2b8", side: "#d9825a" },
  { front: "#ffc95c", top: "#ffe7ad", side: "#dc9f34" },
];

// Geometry in SVG units: front face W wide, extruded back by DX/DY (oblique projection).
const W = 16;
const GAP = 6;
const STEP = W + GAP;
const DX = 7;
const DY = 5;
const HEIGHTS = [5, 20, 34, 50, 68];
const BASE = 82; // baseline y (room above for the tallest block + depth)
const WALK_START = 0.45; // s
const WALK_TIME = 2.1; // s for the whole timeline — one continuous glide

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// API days (oldest first) → positioned blocks, left to right.
export const skylineLayout = (days) => {
  const blocks = days.map((d, i) => {
    const [dd, mm, yyyy] = d.date.split("-").map(Number);
    return { ...d, i, x: i * STEP, h: HEIGHTS[d.level] ?? HEIGHTS[0], dayOfMonth: dd, month: mm - 1, year: yyyy };
  });
  const width = blocks.length ? (blocks.length - 1) * STEP + W + DX : 0;
  return { blocks, width, height: BASE + 4 };
};

const faces = (x, h) => {
  const top = BASE - h;
  return {
    front: `${x},${top} ${x + W},${top} ${x + W},${BASE} ${x},${BASE}`,
    top: `${x},${top} ${x + DX},${top - DY} ${x + W + DX},${top - DY} ${x + W},${top}`,
    side: `${x + W},${top} ${x + W + DX},${top - DY} ${x + W + DX},${BASE - DY} ${x + W},${BASE}`,
  };
};

const dateText = (b) => new Date(b.year, b.month, b.dayOfMonth).toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short" });
const describe = (b) => {
  if (b.isToday && !b.activities) return "Today · keep the streak alive";
  if (!b.activities) return `${dateText(b)} · No activity`;
  return `${dateText(b)} · ${b.activities} ${b.activities === 1 ? "activity" : "activities"}${b.xp ? ` · +${b.xp} XP` : ""}`;
};

// 30-day streak skyline drawn straight onto the home hero. Click / Enter on a day opens it in the streak calendar.
const StreakHeatmap = ({ className = "" }) => {
  const dispatch = useDispatch();
  const reduce = useReducedMotion();
  const [data, setData] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [walked, setWalked] = useState(false);
  const dayRefs = useRef([]);

  useEffect(() => {
    let current = true;
    getStreakCalendar(30)
      .then((res) => current && setData(res?.success ? res.data : false))
      .catch(() => current && setData(false));
    return () => { current = false; };
  }, []);

  const { blocks, width, height } = useMemo(() => skylineLayout(data?.days ?? []), [data]);
  const n = blocks.length;
  const activeDays = blocks.filter((b) => b.activities > 0).length;
  const animate = n > 0 && !reduce;
  // Each block rises the moment the (linear) glide passes over it.
  const riseAt = (i) => WALK_START + (n > 1 ? (i / (n - 1)) * WALK_TIME : 0);

  useEffect(() => {
    if (!n) return undefined;
    if (!animate) { setWalked(true); return undefined; }
    const t = setTimeout(() => setWalked(true), (WALK_START + WALK_TIME + 0.5) * 1000);
    return () => clearTimeout(t);
  }, [n, animate]);

  if (data === false) return null; // calendar unavailable: the hero just shows its text
  if (!data) return <div className={`h-40 animate-pulse rounded-3xl bg-white/[0.05] ${className}`} aria-hidden="true" />;

  const pct = (x) => `${(x / width) * 100}%`;
  const today = blocks.at(-1);
  const open = (b) => dispatch(openStreaksOn(b.date));
  const onKey = (e, i) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(blocks[i]); return; }
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: n - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    dayRefs.current[Math.max(0, Math.min(n - 1, next))]?.focus();
  };
  // Labels: first day, each Monday (not crowding today), and today.
  const labels = blocks.filter((b, i) => i === 0 || (b.day === "Mon" && i > 3 && i < n - 2) || b.isToday);

  return (
    <section data-focus="streak" aria-label="Your last 30 days of learning" className={`min-w-0 ${className}`} onMouseLeave={() => setHovered(null)}>
      {/* Header: streak + legend */}
      <div className="flex items-center justify-between gap-4">
        <p className="inline-flex items-center gap-2 text-sm font-black text-white">
          <PiFireDuotone className={`size-5 ${data.currentStreak ? "text-[#ffb38a]" : "text-white/50"}`} aria-hidden="true" />
          {data.currentStreak}-day streak
          <span className="font-bold text-white/50">· best {data.longestStreak}</span>
        </p>
        <span className="flex shrink-0 items-center gap-1 text-[0.625rem] font-bold text-white/45" aria-hidden="true">
          Less
          {LEVEL_FACES.map((f) => (
            <span key={f.front} className="size-2.5 rounded-[3px] shadow-[inset_0_-2px_0_rgba(0,0,0,0.25)]" style={{ background: f.front }} />
          ))}
          More
        </span>
      </div>

      {/* Skyline */}
      <div className="relative mt-4">
        <svg viewBox={`-2 -2 ${width + 4} ${height + 6}`} className="block w-full overflow-visible" role="group" aria-label="Daily activity, oldest first. Use the arrow keys to move between days.">
          <defs>
            <linearGradient id="streak-floor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0.1" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="streak-trail" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#ffd27a" stopOpacity="0" />
              <stop offset="1" stopColor="#ffd27a" stopOpacity="0.9" />
            </linearGradient>
          </defs>

          {/* Platform the blocks stand on */}
          <polygon points={`-2,${BASE + 2} ${width - DX + 2},${BASE + 2} ${width + 2},${BASE - DY + 1} ${DX - 2},${BASE - DY + 1}`} fill="url(#streak-floor)" />

          {blocks.map((b) => {
            const f = faces(b.x, b.h);
            const face = LEVEL_FACES[b.level] ?? LEVEL_FACES[0];
            const isHot = hovered === b.i;
            return (
              <g
                key={b.date}
                ref={(el) => (dayRefs.current[b.i] = el)}
                role="button"
                tabIndex={b.isToday ? 0 : -1}
                aria-label={`${describe(b)}. Open in calendar.`}
                className="cursor-pointer outline-none"
                onMouseEnter={() => setHovered(b.i)}
                onFocus={() => setHovered(b.i)}
                onBlur={() => setHovered(null)}
                onClick={() => open(b)}
                onKeyDown={(e) => onKey(e, b.i)}
              >
                {/* Hit area: the whole column, so short blocks are easy to point at */}
                <rect x={b.x - GAP / 2} y={0} width={STEP} height={BASE + 4} fill="transparent" />
                <motion.g animate={{ y: isHot ? -6 : 0 }} transition={{ type: "spring", stiffness: 420, damping: 26 }}>
                  <motion.g
                    style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}
                    initial={animate ? { scaleY: 0.06, opacity: 0.35 } : false}
                    animate={{ scaleY: 1, opacity: 1 }}
                    transition={{
                      scaleY: { type: "spring", stiffness: 210, damping: 17, mass: 0.8, delay: animate ? riseAt(b.i) : 0 },
                      opacity: { duration: 0.3, delay: animate ? riseAt(b.i) : 0 },
                    }}
                  >
                    <polygon points={f.side} fill={face.side} />
                    <polygon points={f.front} fill={face.front} />
                    <polygon points={f.top} fill={face.top} stroke={isHot ? "#fff" : "none"} strokeWidth="1.2" strokeLinejoin="round" />
                    {b.isToday && !b.activities && (
                      <polygon points={f.top} fill="none" stroke="#ffd27a" strokeWidth="1.2" strokeDasharray="2 2" strokeLinejoin="round" />
                    )}
                  </motion.g>
                </motion.g>
              </g>
            );
          })}

          {/* Glowing trail along the platform as the flame glides */}
          {animate && !walked && (
            <motion.rect
              x={0}
              y={BASE + 1}
              height={2.5}
              rx={1.25}
              fill="url(#streak-trail)"
              initial={{ width: 0, opacity: 1 }}
              animate={{ width: [0, width], opacity: [1, 1, 0] }}
              transition={{ width: { duration: WALK_TIME, delay: WALK_START, ease: "linear" }, opacity: { duration: WALK_TIME + 0.4, delay: WALK_START, times: [0, 0.85, 1] } }}
            />
          )}
        </svg>

        {/* The flame: one smooth glide over the tops, left → right */}
        {animate && !walked && (
          <motion.span
            className="pointer-events-none absolute -top-3 -ml-3 grid size-6 place-items-center"
            initial={{ left: pct(W / 2), opacity: 0, scale: 0.6 }}
            animate={{ left: pct(today.x + W / 2), opacity: [0, 1, 1, 0], scale: [0.6, 1, 1, 0.6] }}
            transition={{
              left: { duration: WALK_TIME, delay: WALK_START, ease: "linear" },
              opacity: { duration: WALK_TIME + 0.3, delay: WALK_START - 0.15, times: [0, 0.08, 0.9, 1] },
              scale: { duration: WALK_TIME + 0.3, delay: WALK_START - 0.15, times: [0, 0.08, 0.9, 1] },
            }}
            aria-hidden="true"
          >
            <span className="absolute inset-0 rounded-full bg-[#ffd27a]/45 blur-md" />
            <motion.span className="relative" animate={{ y: [0, -3, 0] }} transition={{ duration: 0.5, repeat: Infinity, ease: "easeInOut" }}>
              <PiFireDuotone className="size-6 text-[#ffd27a] drop-shadow-[0_0_8px_rgba(255,210,122,0.9)]" />
            </motion.span>
          </motion.span>
        )}

        {/* Today: soft gold beacon above its block once the glide lands */}
        {walked && !reduce && today && (
          <motion.span
            className="pointer-events-none absolute -ml-1 size-2 rounded-full bg-[#ffd27a] shadow-[0_0_10px_rgba(255,210,122,0.9)]"
            style={{ left: pct(today.x + W / 2 + DX / 2), top: `${((BASE - today.h - DY - 10) / (height + 6)) * 100}%` }}
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: [0.4, 1, 0.4], scale: [0.9, 1.2, 0.9] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            aria-hidden="true"
          />
        )}

      </div>

      {/* Date labels under the skyline */}
      <div className="relative mt-1.5 h-4" aria-hidden="true">
        {labels.map((b) => (
          <span
            key={b.date}
            className={`absolute -translate-x-1/2 whitespace-nowrap text-[0.625rem] font-bold ${b.isToday ? "text-[#ffd27a]" : "text-white/45"}`}
            style={{ left: pct(b.x + W / 2) }}
          >
            {b.isToday ? "Today" : `${b.dayOfMonth} ${MONTHS[b.month]}`}
          </span>
        ))}
      </div>

      {/* Readout */}
      <p className="mt-2 truncate text-xs font-bold text-white/70" aria-live="polite">
        {hovered !== null && blocks[hovered] ? describe(blocks[hovered]) : `${activeDays} active ${activeDays === 1 ? "day" : "days"} in the last 30 · tap a day to open it`}
      </p>
    </section>
  );
};

export default StreakHeatmap;
