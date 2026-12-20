// Today's plan: the streak, the one thing to do next, and what else counts. New learning comes first; once there is
// none left, the day's Daily Recall level and a quiz retake are what keep the streak going.
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { PiArrowRightBold, PiCardsDuotone, PiCheckBold, PiCheckFatFill, PiCodeDuotone, PiExamDuotone, PiLightningFill, PiLockSimpleOpenDuotone, PiPlayFill, PiPuzzlePieceDuotone } from "react-icons/pi";

import { TodayPlanSkeleton } from "../ui/PageSkeletons";
import { cascade } from "../ui/motion";
import { openQuiz } from "../interview-prep/QuizCard";
import StreakReactor from "../streaks/StreakReactor";
import { nextModuleText } from "../../utils/nextModule";
import { problemOfTheDay } from "../../utils/problemOfTheDay";
import "./today-plan.css";

const isToday = (value) => value && new Date(value).toDateString() === new Date().toDateString();
const capital = (text) => `${text.charAt(0).toUpperCase()}${text.slice(1)}`;

// The finished quiz with the lowest best score: the one worth retaking.
export const weakestQuiz = (quizzes) => quizzes
  .filter((quiz) => quiz.isCompleted && quiz.questionCount > 0)
  .reduce((worst, quiz) => (!worst || Number(quiz.bestScorePercent ?? 0) < Number(worst.bestScorePercent ?? 0) ? quiz : worst), null);

const KIND = {
  lesson: { icon: PiPlayFill, color: "var(--color-quest-lesson)", deep: "#3a1a94" },
  quiz: { icon: PiExamDuotone, color: "var(--color-quest-quiz)", deep: "#a04a00" },
  cards: { icon: PiCardsDuotone, color: "var(--color-quest-cards)", deep: "#8c1f60" },
  recall: { icon: PiPuzzlePieceDuotone, color: "var(--color-quest-recall)", deep: "#2d0a78" },
  problem: { icon: PiCodeDuotone, color: "var(--color-quest-problem)", deep: "#0d4196" },
};

const paper = "absolute grid place-items-center rounded-xl bg-[#fff] shadow-[0_10px_20px_-8px_rgba(20,0,60,0.55)]";
// One small moving picture per kind of quest.
const QuestArt = ({ kind, score }) => {
  if (kind === "recall") {
    return (
      <div className="plan-fan plan-float relative size-32">
        {[["-14deg", "-1.6rem", "0.4rem", "A", "#ffb547"], ["14deg", "1.6rem", "0.4rem", "B", "#cf3f8f"], ["0deg", "0rem", "0rem", "?", "#5013c0"]].map(([r, x, y, text, color]) => (
          <span key={text} className={`${paper} inset-x-7 inset-y-3 text-4xl font-black`} style={{ "--r": r, "--x": x, "--y": y, color }}>{text}</span>
        ))}
      </div>
    );
  }
  if (kind === "lesson") {
    return (
      <div className="relative grid size-28 place-items-center">
        <span className="plan-pulse absolute inset-4 rounded-full bg-white/40" /><span className="plan-pulse absolute inset-4 rounded-full bg-white/40" />
        <span className="relative grid size-20 place-items-center rounded-full bg-[#fff] text-quest-lesson"><PiPlayFill className="ml-1 size-9" /></span>
      </div>
    );
  }
  if (kind === "quiz") {
    const arc = 2 * Math.PI * 44;
    return (
      <div className="relative grid size-28 place-items-center">
        <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" fill="none" strokeWidth="10" strokeLinecap="round">
          <circle cx="50" cy="50" r="44" stroke="#fff" strokeOpacity="0.25" />
          <motion.circle cx="50" cy="50" r="44" stroke="#fff" strokeDasharray={arc} initial={{ strokeDashoffset: arc }} animate={{ strokeDashoffset: arc * (1 - (score ?? 0) / 100) }} transition={{ duration: 1.4, delay: 0.3, ease: [0.2, 0.8, 0.2, 1] }} />
        </svg>
        <span className="text-2xl font-black">{score != null ? `${score}%` : <PiExamDuotone className="size-11" />}</span>
      </div>
    );
  }
  if (kind === "cards") {
    return (
      <div className="plan-fan plan-float relative size-28">
        <span className={`${paper} inset-x-5 inset-y-3 opacity-70`} style={{ "--r": "-12deg", "--x": "-0.6rem", "--y": "0.2rem" }} />
        <span className={`${paper} inset-x-5 inset-y-3 text-quest-cards`} style={{ "--r": "6deg", "--x": "0.4rem", "--y": "0rem" }}><PiCardsDuotone className="size-10" /></span>
      </div>
    );
  }
  return (
    <div className="plan-type flex w-32 flex-col gap-2 rounded-2xl bg-[#0b1f4a] p-4">
      {[["70%", "#8cc4ff"], ["90%", "#ffb547"], ["55%", "#93d5b4"], ["75%", "#d3c4fd"]].map(([width, background]) => <span key={width} className="h-2 rounded-full" style={{ width, background }} />)}
    </div>
  );
};

const Featured = ({ quest, safe, showStreak }) => {
  const { color, deep } = KIND[quest.kind];
  return (
    <motion.article variants={cascade.item} className="group relative isolate flex min-h-52 items-center justify-between gap-3 overflow-hidden rounded-3xl p-5 text-white sm:p-7"
      style={{ background: `radial-gradient(80% 130% at 100% 0%, color-mix(in srgb, ${color} 72%, white) 0%, ${color} 48%, ${deep} 115%)` }}>
      <div className="min-w-0 flex-1">
        {showStreak && <p className="text-sm font-bold text-white/90">{safe ? "Keep going" : "This saves your streak"}</p>}
        <h3 className="mt-1 text-xl font-black leading-tight text-balance line-clamp-3 sm:text-2xl">{quest.title}</h3>
        <p className="mt-2 text-sm font-semibold text-white/90">{quest.detail}</p>
        <button type="button" onClick={quest.onClick} style={{ "--edge": deep }}
          className="mt-5 rounded-2xl font-black text-[#1c0743] after:absolute after:inset-0 focus-visible:outline-white">
          <span className="plan-press inline-flex min-h-11 items-center gap-2 rounded-2xl bg-[#fff] px-6">
            {quest.action}
            {quest.xp > 0 && <span className="inline-flex items-center gap-0.5 rounded-lg bg-flame-shade200 px-1.5 py-0.5 text-xs text-[#5a2c00]" aria-hidden="true"><PiLightningFill className="size-3" />+{quest.xp}</span>}
          </span>
        </button>
      </div>
      <div className="pointer-events-none -mr-2 shrink-0 origin-right max-sm:scale-[0.8] sm:mr-4 lg:mr-8" aria-hidden="true"><QuestArt kind={quest.kind} score={quest.score} /></div>
    </motion.article>
  );
};

const Quest = ({ quest }) => {
  const { icon: Icon, color } = KIND[quest.kind];
  return (
    <motion.li variants={cascade.item} className="group relative flex items-center gap-3.5 rounded-3xl p-4 transition-shadow hover:shadow-[0_14px_30px_-18px_rgba(80,19,192,0.55)]"
      style={{ background: quest.done ? "color-mix(in srgb, #12805c 11%, transparent)" : `color-mix(in srgb, ${color} 10%, transparent)` }}>
      <span className="grid size-12 shrink-0 place-items-center rounded-2xl text-white transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105" style={{ background: quest.done ? "#12805c" : color }}
        role="img" aria-label={quest.done ? "Done" : "To do"}>
        {quest.done
          ? <motion.span initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 320, damping: 13, delay: 0.45 }}><PiCheckBold className="size-6" /></motion.span>
          : <Icon className="size-6" />}
      </span>
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 font-bold leading-snug text-content">{quest.title}</p>
        <p className="mt-0.5 text-xs font-semibold text-content-secondary">{quest.detail}</p>
      </div>
      {quest.onClick && !quest.done && (
        <button type="button" onClick={quest.onClick} aria-label={`${quest.action}: ${quest.title}`}
          className="grid size-11 shrink-0 place-items-center rounded-full text-content after:absolute after:inset-0 after:rounded-3xl">
          <PiArrowRightBold className="size-5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
        </button>
      )}
    </motion.li>
  );
};

// Everything that counts today, most useful first.
const questsOf = ({ data, course, onResume, dispatch, navigate }) => {
  const { recall } = data;
  const chapter = course?.currentChapter;
  const newQuiz = data.quizzes.find((row) => !row.isCompleted);
  const retake = newQuiz ? null : weakestQuiz(data.quizzes);
  const quizDone = data.history.some((row) => isToday(row.completedAt));
  const solved = data.problems.find((row) => row.userStatus === "passed" && isToday(row.latestSubmissionAt));
  const problem = problemOfTheDay(data.problems);
  const sets = recall?.pending?.flashcards ?? 0;
  return [
    chapter?.chapterId && {
      kind: "lesson", title: `Finish “${chapter.title}”`, detail: course.courseTitle || course.title, action: "Resume", onClick: () => onResume(course),
    },
    quizDone && { kind: "quiz", done: true, title: "Quiz finished today", detail: "It counts for your streak" },
    newQuiz && !quizDone && {
      kind: "quiz", title: `Take the “${newQuiz.title}” quiz`, action: "Start", onClick: () => openQuiz(dispatch, newQuiz),
      detail: `${newQuiz.questionCount} questions${newQuiz.timeLimit ? `, ${newQuiz.timeLimit} min` : ""}`,
    },
    sets > 0 && {
      kind: "cards", title: "Go through a flashcard set", detail: `${sets} new ${sets === 1 ? "set" : "sets"} ready for you`, action: "Open", onClick: () => navigate("/interview-prep"),
    },
    (recall?.available || recall?.countedToday) && {
      kind: "recall", done: recall.countedToday, xp: recall.xp, action: "Play", onClick: () => navigate("/daily-recall"),
      title: recall.countedToday ? "Daily Recall done for today" : `Play Daily Recall, level ${recall.level}`,
      detail: recall.countedToday ? `+${recall.xp} XP earned today` : "Three quick games from your chapters, plus interview English",
    },
    retake && !quizDone && {
      kind: "quiz", score: retake.bestScorePercent ?? null, title: `Beat your score in “${retake.title}”`, action: "Retake", onClick: () => openQuiz(dispatch, retake),
      detail: `${retake.bestScorePercent != null ? `Your best is ${retake.bestScorePercent}%. ` : ""}A retake counts for your streak`,
    },
    (problem || solved) && {
      kind: "problem", done: Boolean(solved), title: solved ? `Solved “${solved.title}”` : problem.title, action: "Solve", onClick: problem && (() => navigate(`/problems/${problem.id}`)),
      detail: solved ? "Problem of the day" : `Problem of the day, ${capital(problem.difficulty)}, ${problem.time} min`,
    },
  ].filter(Boolean);
};

export const TodayPlan = ({ data, course, onResume, onOpen }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const streakOn = useSelector((state) => state.user.config?.showUserStreaks) ?? true;
  if (!data) return <TodayPlanSkeleton />;
  const streak = data.recall?.streak ?? data.streak;
  const showStreak = Boolean(streakOn && streak);
  const quests = questsOf({ data, course, onResume, dispatch, navigate });
  const featured = quests.find((quest) => !quest.done);
  const rest = quests.filter((quest) => quest !== featured);
  const caughtUp = course && !course.currentChapter?.chapterId;

  return (
    <section className="surface-card rounded-4xl p-4 sm:p-5" aria-labelledby="today-plan-title">
      <div className="mb-4 px-1">
        <h2 id="today-plan-title" className="text-xl font-black text-content">Today’s plan</h2>
        {showStreak && (
          <p className="text-sm font-semibold text-content-secondary">
            {streak.todayDone ? "Today counts for your streak. Anything more is a bonus." : featured ? "Any one of these counts for your streak." : "New things to do unlock as you learn."}
          </p>
        )}
      </div>
      <div className={`grid gap-4 ${showStreak ? "lg:grid-cols-[17rem_minmax(0,1fr)]" : ""}`}>
        {showStreak && <StreakReactor streak={streak} freezes={streak.freezes} />}
        <motion.div className="@container flex min-w-0 flex-col gap-3" variants={cascade.container} initial={false} animate="show">
          {featured ? <Featured quest={featured} safe={streak?.todayDone} showStreak={showStreak} /> : (
            <motion.div variants={cascade.item} className="flex min-h-52 flex-col items-center justify-center gap-2 rounded-3xl bg-[color-mix(in_srgb,#12805c_11%,transparent)] p-6 text-center">
              <PiCheckFatFill className="plan-float size-12 text-[#12805c]" aria-hidden="true" />
              <h3 className="text-xl font-black text-content">{quests.length ? "You did everything on today’s list" : "Quizzes are on the way"}</h3>
              <p className="font-semibold text-content-secondary">{quests.length ? "Come back tomorrow for a new one." : "They unlock as you finish chapters."}</p>
            </motion.div>
          )}
          {rest.length > 0 && <ul className={`grid gap-3 ${rest.length > 1 ? "@xl:grid-cols-2" : ""}`}>{rest.map((quest) => <Quest key={`${quest.kind}-${quest.title}`} quest={quest} />)}</ul>}
          {caughtUp && (
            // The next module is waiting on its weekly unlock.
            <motion.button type="button" variants={cascade.item} onClick={() => onOpen(course)} className="group flex min-h-14 items-center gap-3 rounded-3xl border-2 border-dashed border-primary-shade350 px-4 py-2.5 text-left">
              <PiLockSimpleOpenDuotone className="size-6 shrink-0 text-primary-shade500 transition-transform duration-300 group-hover:-rotate-12" aria-hidden="true" />
              <span className="min-w-0 flex-1 text-sm font-bold text-content">{nextModuleText(course)}<span className="block text-xs font-semibold text-content-secondary">You’re all caught up in {course.courseTitle || course.title}</span></span>
              <PiArrowRightBold className="size-4 shrink-0 text-content-secondary transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
            </motion.button>
          )}
        </motion.div>
      </div>
    </section>
  );
};
