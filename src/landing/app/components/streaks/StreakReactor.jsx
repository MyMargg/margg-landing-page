// The streak as one object: a living flame inside a seven-part ring. Each streak day lights a part, from fire to ice,
// because closing the ring earns a streak freeze. Below it, the freezes held.
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { PiHourglassMediumDuotone, PiShieldCheckDuotone } from "react-icons/pi";
import { CountUp } from "../ui/motion";
import { LiveFlame, LiveSnowflake } from "./LiveIcons";

const RING_DAYS = 7; // a freeze per 7 streak days (service-core FREEZE_EVERY)
const RING = ["#ff6a2a", "#ff8f3a", "#ffb547", "#ffe0a3", "#dcefff", "#aed7ff", "#7fbdff"];
const R = 56;
const PART = (2 * Math.PI * R) / RING_DAYS;

// Streak days are IST days.
const msLeftToday = () => 86400000 - ((Date.now() + 19800000) % 86400000);
const clock = (ms) => `${Math.floor(ms / 3600000)}h ${String(Math.floor(ms / 60000) % 60).padStart(2, "0")}m`;
const useTimeLeft = (on) => {
  const [left, setLeft] = useState(msLeftToday);
  useEffect(() => {
    if (!on) return undefined;
    const timer = setInterval(() => setLeft(msLeftToday()), 20000);
    return () => clearInterval(timer);
  }, [on]);
  return clock(left);
};

// How much of the ring is lit: a just-closed ring stays closed for the day that closed it.
export const ringParts = (days, todayDone) => (days && todayDone && days % RING_DAYS === 0 ? RING_DAYS : days % RING_DAYS);

const StreakReactor = ({ streak, freezes }) => {
  const reduce = useReducedMotion();
  const days = streak.currentStreak ?? 0;
  const { todayDone } = streak;
  const lit = ringParts(days, todayDone);
  const toGo = RING_DAYS - (lit % RING_DAYS);
  const timeLeft = useTimeLeft(!todayDone);
  const full = freezes && freezes.held >= freezes.max;

  return (
    <div className="relative isolate flex flex-col gap-4 overflow-hidden rounded-3xl md:max-lg:flex-row md:max-lg:items-center md:max-lg:justify-between bg-[radial-gradient(90%_70%_at_50%_0%,#4a1ba6_0%,#260a5c_55%,#1c0743_100%)] p-5 text-white">
      <div className="flex items-center gap-4 lg:flex-col lg:gap-2 lg:text-center">
        <div className="relative grid size-32 shrink-0 place-items-center lg:size-44">
          <span className="plan-glow absolute inset-3 -z-10 rounded-full" style={{ background: `radial-gradient(circle, ${todayDone ? "rgba(255,140,60,0.6)" : "rgba(176,149,227,0.4)"} 0%, transparent 68%)` }} aria-hidden="true" />
          <svg viewBox="0 0 128 128" className="absolute inset-0 -rotate-90" aria-hidden="true">
            {RING.map((color, i) => {
              const next = i === lit && !todayDone;
              return (
                <g key={color} transform={`rotate(${(i * 360) / RING_DAYS + 4} 64 64)`} fill="none" strokeWidth="7" strokeLinecap="round">
                  <circle cx="64" cy="64" r={R} stroke="#fff" strokeOpacity="0.12" strokeDasharray={`${PART - 11} 999`} />
                  {(i < lit || next) && (
                    <motion.circle cx="64" cy="64" r={R} stroke={color} strokeDasharray={`${PART - 11} 999`} className={next ? "plan-today-segment" : ""}
                      initial={reduce || next ? false : { opacity: 0 }} animate={next ? undefined : { opacity: 1 }} transition={{ delay: 0.2 + i * 0.13, duration: 0.45 }} />
                  )}
                </g>
              );
            })}
          </svg>
          <LiveFlame rich low={!todayDone} className="h-[58%]" />
          {/* Where the ring closes: the freeze it earns */}
          {freezes && (
            <span className={`absolute -top-1 grid size-8 place-items-center rounded-full border-2 border-[#260a5c] lg:size-9 ${lit === RING_DAYS ? "bg-ice-shade400 text-ice-shade700" : "bg-[#3d2280] text-ice-shade400"}`}>
              <LiveSnowflake className="size-5" />
            </span>
          )}
        </div>
        <div className="min-w-0">
          <p className="flex items-baseline gap-2 lg:justify-center">
            <span className="text-5xl font-black leading-none tracking-tight tabular-nums"><CountUp value={days} /></span>
            <span className="text-base font-bold text-white/80">day streak</span>
          </p>
          <p className={`mt-3 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-bold ${todayDone ? "bg-[#1d6b52] text-[#d3ffe9]" : "bg-flame-shade400 text-[#3d1a00]"}`}>
            {todayDone
              ? <><PiShieldCheckDuotone className="size-4.5 shrink-0" aria-hidden="true" />Safe for today</>
              : <><PiHourglassMediumDuotone className="size-4.5 shrink-0" aria-hidden="true" />{timeLeft} left</>}
          </p>
        </div>
      </div>

      {freezes && (
        <div className="mt-auto flex items-center gap-3 rounded-2xl md:max-lg:my-auto bg-white/8 p-3">
          <div className="flex shrink-0 gap-1.5" role="img" aria-label={`${freezes.held} of ${freezes.max} streak freezes saved`}>
            {Array.from({ length: freezes.max }, (_, i) => (i < freezes.held ? (
              <span key={i} className="grid size-11 place-items-center rounded-xl lg:size-10 bg-[linear-gradient(160deg,#f2f9ff,#8cc4ff)] text-ice-shade700 shadow-[inset_0_-3px_0_rgba(15,79,168,0.25),0_0_16px_rgba(140,196,255,0.45)]"><LiveSnowflake rich className="size-7" /></span>
            ) : (
              <span key={i} className="grid size-11 place-items-center rounded-xl lg:size-10 border-2 border-dashed border-white/25 text-white/30"><LiveSnowflake className="size-6" /></span>
            )))}
          </div>
          <p className="text-sm font-bold leading-snug">
            {full ? `${freezes.held} freezes ready` : `Next freeze in ${toGo} ${toGo === 1 ? "day" : "days"}`}
            <span className="mt-0.5 block text-xs font-semibold text-white/75">One covers a day you miss</span>
          </p>
        </div>
      )}
    </div>
  );
};

export default StreakReactor;
