// The Daily Recall start screen: a world of ten levels on a winding path, and today's level, or why it's closed.
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { PiArrowClockwiseDuotone, PiBriefcaseDuotone, PiCaretLeftBold, PiCaretRightBold, PiFireDuotone, PiLockSimpleDuotone, PiLockSimpleFill, PiMoonStarsDuotone, PiStarFill, PiTimerDuotone } from "react-icons/pi";
import { cn } from "../../utils/cn";
import { GAMES, setTimerOn, timerOn } from "./games";

const PER_WORLD = 10;
// Two rows of five, the second running back, with a little wave.
const spot = (i) => { const row = i < 5 ? 0 : 1; const col = row ? 9 - i : i; return { x: 10 + col * 20, y: (row ? 75 : 27) + (col % 2 ? 5 : -5) }; };
const trail = (count) => Array.from({ length: count }, (_, i) => spot(i)).reduce((d, p, i, all) => {
  if (!i) return `M${p.x} ${p.y}`;
  const from = all[i - 1];
  const bulge = i === 5 ? 12 : 0; // the turn at the end of the first row
  const mid = (from.x + p.x) / 2;
  return `${d} C${bulge ? from.x + bulge : mid} ${from.y} ${bulge ? p.x + bulge : mid} ${p.y} ${p.x} ${p.y}`;
}, "");

export const Stars = ({ count, className = "size-3.5" }) => (
  <span className="flex gap-0.5" role="img" aria-label={`${count} of 3 stars`}>
    {[1, 2, 3].map((n) => <PiStarFill key={n} className={cn(className, n <= count ? "text-flame-shade400" : "text-white/25")} aria-hidden="true" />)}
  </span>
);

const Node = ({ item, index, next, open }) => {
  const reduce = useReducedMotion();
  const { x, y } = spot(index);
  const locked = item.level > next;
  const current = item.level === next;
  return (
    <li className="absolute" style={{ left: `${x}%`, top: `${y}%` }}>
      <motion.div className="-mt-7 -ml-7 flex w-14 flex-col items-center gap-1.5 sm:-mt-8 sm:-ml-8 sm:w-16" initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 320, damping: 17, delay: index * 0.045 }}>
        <span role="img" aria-label={`Level ${item.level}${item.interview ? ", Interview round" : ""}${locked ? ", locked" : current ? ", next" : `, passed with ${item.stars} of 3 stars`}`}
          className={cn("recall-node relative grid size-14 place-items-center rounded-full text-lg font-black tabular-nums sm:size-16 sm:text-xl",
            locked ? "bg-[#43278a] text-white/70" : current ? cn("bg-[#fff] text-[#1c0743]", open && "recall-node-next") : "bg-flame-shade400 text-[#3d1a00]")}>
          {item.interview ? <PiBriefcaseDuotone className="size-7" aria-hidden="true" /> : locked ? <PiLockSimpleFill className="size-5" aria-hidden="true" /> : item.level}
        </span>
        {item.stars > 0 && <Stars count={item.stars} />}
      </motion.div>
    </li>
  );
};

const count = (n, one, many) => n > 0 && `${n} ${n === 1 ? one : many}`;
const Closed = ({ status, onHome }) => {
  const done = status.reason === "done_today";
  const Icon = done ? PiMoonStarsDuotone : PiLockSimpleDuotone;
  const { lessons, quizzes, flashcards } = status.pending;
  const left = [count(lessons, "lesson", "lessons"), count(quizzes, "quiz", "quizzes"), count(flashcards, "flashcard set", "flashcard sets")].filter(Boolean).join(", ");
  return (
    <section aria-label="Closed for now" className="rounded-4xl bg-white/10 p-5 text-center sm:p-7">
      <Icon className={cn("mx-auto size-14", done ? "text-ice-shade400" : "text-flame-shade400")} aria-hidden="true" />
      <h2 className="mt-3 text-2xl font-black text-balance">{done ? "That’s today’s level" : "You have something new first"}</h2>
      <p className="mt-2 font-semibold text-white/90">
        {done ? `Your streak is safe. One level a day: level ${status.level} opens tomorrow.` : `Still open for you: ${left}. Finishing any of them keeps your streak. Level ${status.level} opens when nothing new is left.`}
      </p>
      <button type="button" onClick={onHome} className="recall-play mt-5 min-h-14 w-full rounded-2xl px-6 text-lg font-black focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-white">{done ? "Back to home" : "Continue learning"}</button>
    </section>
  );
};

export default function LevelMap({ status, busy, onPlay, onHome }) {
  const worlds = [];
  for (let i = 0; i < status.levels.length; i += PER_WORLD) worlds.push(status.levels.slice(i, i + PER_WORLD));
  const [shown, setShown] = useState(worlds.length - 1);
  const [timer, setTimer] = useState(timerOn);
  const world = worlds[shown];
  const { level } = status;
  const today = status.levels.find((item) => item.level === level);
  const done = world.filter((item) => item.stars).length;
  const toggleTimer = () => { setTimerOn(!timer); setTimer(!timer); };
  const arrow = "grid size-11 shrink-0 place-items-center rounded-2xl bg-white/10 transition-colors hover:bg-white/20 disabled:opacity-30 focus-visible:outline-3 focus-visible:outline-white";

  return (
    <div className="mx-auto grid w-full max-w-6xl flex-1 content-center items-center gap-4 sm:gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(19rem,1fr)] lg:gap-12">
      <div className="min-w-0">
        <div className="flex items-center justify-between gap-3">
          <button type="button" className={arrow} disabled={!shown} onClick={() => setShown(shown - 1)} aria-label="Earlier levels"><PiCaretLeftBold className="size-5" aria-hidden="true" /></button>
          <div className="text-center">
            <h1 className="text-2xl font-black text-balance sm:text-4xl">{world[0].world}</h1>
            <p className="mt-0.5 text-sm font-bold text-white/80">Levels {world[0].level} to {world.at(-1).level}, {done} of {world.length} passed</p>
          </div>
          <button type="button" className={arrow} disabled={shown === worlds.length - 1} onClick={() => setShown(shown + 1)} aria-label="Later levels"><PiCaretRightBold className="size-5" aria-hidden="true" /></button>
        </div>
        <ol key={shown} className="relative mt-3 h-56 sm:mt-4 sm:h-84" aria-label={`Levels in ${world[0].world}`}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" fill="none" strokeLinecap="round" aria-hidden="true">
            <path d={trail(world.length)} stroke="#fff" strokeOpacity="0.16" strokeWidth="10" vectorEffect="non-scaling-stroke" />
            {done > 0 && <path d={trail(Math.min(done + 1, world.length))} stroke="#ffb547" strokeWidth="5" strokeDasharray="1 12" vectorEffect="non-scaling-stroke" />}
          </svg>
          {world.map((item, i) => <Node key={item.level} item={item} index={i} next={level} open={status.available} />)}
        </ol>
      </div>

      {!status.available ? <Closed status={status} onHome={onHome} /> : <motion.section aria-label={`Level ${level}`} className="rounded-4xl bg-white/10 p-4 sm:p-7" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-2xl font-black">Level {level}</h2>
          {today.interview && <span className="rounded-full bg-flame-shade400 px-3 py-1 text-sm font-black text-[#3d1a00]">Interview round</span>}
        </div>
        <ul className="mt-3 grid grid-cols-3 gap-2 lg:mt-4 lg:grid-cols-1 lg:gap-2.5">
          {today.games.map((format, i) => {
            const { icon: Icon, title, color } = GAMES[format];
            return (
              <li key={i} className="flex items-center gap-1.5 text-center text-xs leading-tight font-bold max-lg:flex-col sm:text-base lg:gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl text-[#1c0743]" style={{ background: color }} aria-hidden="true"><Icon className="size-6" /></span>{title}
              </li>
            );
          })}
        </ul>
        <ul className="mt-3 flex flex-col gap-1.5 text-sm lg:mt-5 lg:gap-2 font-semibold text-white/90">
          <li className="flex items-start gap-2"><PiFireDuotone className="mt-0.5 size-4.5 shrink-0 text-flame-shade400" aria-hidden="true" />{`Pass it to keep your streak and earn ${status.xp} XP.`}</li>
          {status.dueItems > 0 && <li className="flex items-start gap-2"><PiArrowClockwiseDuotone className="mt-0.5 size-4.5 shrink-0 text-ice-shade400" aria-hidden="true" />{status.dueItems === 1 ? "1 question is" : `${status.dueItems} questions are`} due for another look.</li>}
        </ul>
        {today.timed && (
          <button type="button" role="switch" aria-checked={timer} onClick={toggleTimer} className="mt-3 flex min-h-11 w-full items-center gap-2 rounded-xl text-left text-sm font-bold focus-visible:outline-3 focus-visible:outline-white">
            <PiTimerDuotone className="size-4.5 shrink-0 text-flame-shade400" aria-hidden="true" /><span className="flex-1">Play against the clock</span>
            <span className={cn("relative h-6 w-11 rounded-full transition-colors", timer ? "bg-flame-shade400" : "bg-white/25")} aria-hidden="true"><span className={cn("absolute top-0.5 left-0.5 size-5 rounded-full bg-[#fff] transition-transform", timer && "translate-x-5")} /></span>
          </button>
        )}
        <button type="button" disabled={busy} aria-busy={busy || undefined} onClick={() => onPlay(level)} className="recall-play mt-3 min-h-14 w-full lg:mt-5 rounded-2xl px-6 text-lg font-black focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-white disabled:opacity-70">Play level {level}</button>
      </motion.section>}
    </div>
  );
}
