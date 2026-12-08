// libs
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { PiBrainDuotone, PiCalendarDotsDuotone, PiCheckBold, PiCodeDuotone, PiLightningDuotone, PiTrophyDuotone } from "react-icons/pi";
import { useNavigate } from "react-router-dom";
import { motion } from "motion/react";

// components
import { Skeleton } from "../ui/Skeleton";
import { CountUp, cascade } from "../ui/motion";
import { openQuiz } from "../interview-prep/QuizCard";
import { levelLabel } from "../profile/BadgesCarousel";

// store
import { setMyAchievementsModal } from "../../shims/store/appSlice";

// services
import { getUserAchievements, getWeeklyStreakSummary } from "../../shims/services/rewards";
import { fetchUserEnrolledRoadmapAbstractDetails } from "../../shims/services/roadmap";
import { getAllProblemList } from "../../shims/services/problems";
import { getAvailableQuizzes, getQuizHistory } from "../../shims/services/quiz";
import { getStudentProfile } from "../../shims/services/core";

// utils
import { problemOfTheDay } from "../../utils/problemOfTheDay";
import StreakHeatmap from "./StreakHeatmap";

const isToday = (value) => value && new Date(value).toDateString() === new Date().toDateString();
// A line that reacts to where the learner is today.
const nudge = (data) => {
  if (!data) return "Loading your day…";
  const streak = data.streak?.currentStreak ?? 0;
  if (streak >= 3) return `${streak}-day streak. Keep the run going today.`;
  if (data.history.length || data.problems.some((p) => p.userStatus === "passed")) return "Pick up where you left off and make today count.";
  return "Your roadmap is ready. One chapter today is a great start.";
};
// Everything the home page shows besides courses, fetched in parallel from existing APIs.
export const useHomeData = () => {
  const [data, setData] = useState(null);
  useEffect(() => {
    let current = true;
    Promise.all([
      getWeeklyStreakSummary(),
      getUserAchievements(),
      fetchUserEnrolledRoadmapAbstractDetails(),
      getAllProblemList("limit=100"),
      getAvailableQuizzes(),
      getQuizHistory(20, 0),
      getStudentProfile(),
    ]).then(([streak, achievements, abstract, problems, quizzes, history, profile]) => {
      if (!current) return;
      setData({
        streak: streak?.success ? streak.data : null,
        achievements: achievements?.success ? achievements.data : null,
        analytics: abstract?.success ? abstract.data?.analytics : null,
        leaderboard: abstract?.success ? abstract.data?.leaderboard ?? [] : [],
        problems: problems?.success ? problems.data?.data ?? [] : [],
        quizzes: quizzes?.success ? quizzes.data?.quizzes ?? [] : [],
        history: history?.success ? history.data?.quizHistory ?? [] : [],
        name: profile?.success ? profile.data?.name : null,
      });
    });
    return () => { current = false; };
  }, []);
  return data;
};

const Pill = ({ icon: Icon, children }) => (
  <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-sm font-semibold text-white/90 backdrop-blur">
    <Icon className="size-4 text-[#ffd27a]" aria-hidden="true" />
    {children}
  </span>
);

// Brand banner: date, name, a contextual nudge and two progress pills.
export const Greeting = ({ data }) => {
  const storedName = useSelector((state) => state.user.userData?.name);
  const firstName = String(data?.name || storedName || "").trim().split(" ")[0];
  const me = data?.leaderboard.find((row) => row.currentUser);
  const next = data?.achievements?.progressToNextLevel;
  return (
    <header
      className="relative overflow-hidden rounded-4xl px-6 py-7 text-white md:px-9 md:py-8"
      style={{
        background:
          "radial-gradient(60% 120% at 100% 0%, rgba(255,210,122,0.22) 0%, transparent 55%), radial-gradient(50% 90% at 0% 100%, rgba(176,149,227,0.35) 0%, transparent 60%), linear-gradient(120deg, #230755 0%, #4512a8 55%, #6b3fd0 100%)",
      }}
    >
      <div className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(rgba(255,255,255,1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,1)_1px,transparent_1px)] [background-size:28px_28px]" aria-hidden="true" />
      <div className="relative flex items-center justify-between gap-10">
      <div className="min-w-0 flex-1">
        <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-white/70">
          <PiCalendarDotsDuotone className="size-4" aria-hidden="true" />
          {new Date().toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long" })}
        </p>
        <motion.h1
          className="mt-3 text-3xl font-black tracking-tight md:text-4xl"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
        >
          Welcome back
          {firstName && (
            <>
              ,{" "}
              <span className="bg-gradient-to-r from-[#ffd27a] via-[#ffb38a] to-[#f9a8d4] bg-clip-text text-transparent">{firstName}</span>
            </>
          )}
        </motion.h1>
        <p className="mt-2 max-w-xl font-semibold text-white/75">{nudge(data)}</p>
        {data && (me || next) && (
          <div className="mt-5 flex flex-wrap gap-2">
            {me && <Pill icon={PiTrophyDuotone}>#{me.rankOfUser} on the leaderboard</Pill>}
            {next && <Pill icon={PiLightningDuotone}>{next.xpNeededForNext} XP to {levelLabel(next.nextLevel)}</Pill>}
          </div>
        )}
      </div>
      {/* Phones keep the hero compact; the streak chip in the top bar still shows the count. */}
      <StreakHeatmap className="hidden w-1/2 shrink-0 md:block" />
      </div>
    </header>
  );
};

const Tile = ({ icon: Icon, value, label, onClick, tone }) => (
  <motion.button
    type="button"
    variants={cascade.item}
    onClick={onClick}
    className="surface-card flex flex-col items-start gap-2 rounded-3xl border border-hairline p-3 text-left sm:flex-row sm:items-center sm:gap-4 sm:p-4 transition-shadow hover:shadow-[0_14px_30px_-18px_rgba(80,19,192,0.55)]"
  >
    <span className="grid size-12 shrink-0 place-items-center rounded-2xl" style={{ background: tone.bg, color: tone.fg }} aria-hidden="true">
      <Icon className="size-7" />
    </span>
    <span>
      <span className="block whitespace-nowrap text-xl font-black text-content sm:text-2xl">{value}</span>
      <span className="block text-xs font-bold text-content-secondary">{label}</span>
    </span>
  </motion.button>
);

export const StatTiles = ({ data }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  if (!data) {
    return (
      <div role="status" aria-label="Loading your stats" className="grid grid-cols-3 gap-3 sm:gap-4">
        {Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-20" />)}
      </div>
    );
  }
  const solved = data.problems.filter((problem) => problem.userStatus === "passed").length;
  return (
    <motion.div className="grid grid-cols-3 gap-3 sm:gap-4" data-tour="home-stats" variants={cascade.container} initial="hidden" animate="show">
      <Tile icon={PiLightningDuotone} tone={{ bg: "#f1eaff", fg: "#5013c0" }} value={<CountUp value={data.achievements?.currentLevel?.totalXp ?? 0} suffix=" XP" />} label={levelLabel(data.achievements?.currentLevel) || "Level"} onClick={() => dispatch(setMyAchievementsModal(true))} />
      <Tile icon={PiCodeDuotone} tone={{ bg: "#e7f1ff", fg: "#1f6fe0" }} value={`${solved}/${data.problems.length}`} label="Problems solved" onClick={() => navigate("/problems")} />
      <Tile icon={PiBrainDuotone} tone={{ bg: "#e3f6ee", fg: "#12805c" }} value={<CountUp value={data.history.length} />} label="Quizzes completed" onClick={() => navigate("/interview-prep")} />
    </motion.div>
  );
};

const PlanRow = ({ done, title, detail, action, onClick }) => (
  <li className="flex items-center gap-4 rounded-2xl border border-hairline px-4 py-3">
    <span
      className={`grid size-7 shrink-0 place-items-center rounded-full text-sm font-black ${done ? "bg-[#e3f6ee] text-[#12805c]" : "border-2 border-dashed border-primary-shade200"}`}
      aria-label={done ? "Done" : "To do"}
    >
      {done && <PiCheckBold aria-hidden="true" />}
    </span>
    <div className="min-w-0 flex-1">
      <p className={`truncate font-bold ${done ? "text-content-secondary line-through" : "text-content"}`}>{title}</p>
      <p className="truncate text-xs font-semibold text-content-secondary">{detail}</p>
    </div>
    {onClick && (
      <button type="button" onClick={onClick} className="shrink-0 rounded-full bg-primary-shade50 px-4 py-1.5 text-sm font-bold text-primary-shade600 hover:bg-primary-shade100">
        {action}
      </button>
    )}
  </li>
);

// Three small goals for today: a chapter, a quiz and the problem of the day.
export const TodayPlan = ({ data, course, onResume, onOpen }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  if (!data) return <Skeleton className="h-64" />;
  const quiz = data.quizzes.find((row) => !row.isCompleted);
  const quizDoneToday = data.history.some((row) => isToday(row.completedAt));
  const solvedToday = data.problems.find((problem) => problem.userStatus === "passed" && isToday(problem.latestSubmissionAt));
  const problem = problemOfTheDay(data.problems);
  const chapter = course?.currentChapter;

  return (
    <section className="surface-card rounded-4xl p-5">
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="text-lg font-black text-content">Today’s plan</h2>
        <span className="text-xs font-bold text-content-secondary">3 small wins for today</span>
      </div>
      <ul className="flex flex-col gap-3">
        {course && (chapter?.chapterId ? (
          <PlanRow
            title={`Finish “${chapter.title}”`}
            detail={course.courseTitle || course.title}
            action="Resume"
            onClick={() => onResume(course)}
          />
        ) : (
          // Caught up: the next module is waiting on its weekly unlock.
          <PlanRow
            done
            title={`All caught up in ${course.courseTitle || course.title}`}
            detail={course.nextModuleUnlocksAt
              ? `Module ${course.nextModuleWeek} unlocks ${new Date(course.nextModuleUnlocksAt).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}`
              : "New lessons unlock soon"}
            action="View"
            onClick={() => onOpen(course)}
          />
        ))}
        <PlanRow
          done={quizDoneToday}
          title={quiz ? `Take the “${quiz.title}” quiz` : "Take a quiz"}
          detail={quiz ? `${quiz.questionCount} questions${quiz.timeLimit ? ` · ${quiz.timeLimit} min` : ""}` : "Quizzes unlock as you finish chapters"}
          action="Start"
          onClick={quiz && !quizDoneToday ? () => openQuiz(dispatch, quiz) : undefined}
        />
        <PlanRow
          done={Boolean(solvedToday)}
          title={solvedToday ? `Solved “${solvedToday.title}”` : problem ? `Problem of the day: ${problem.title}` : "All problems solved"}
          detail={problem ? `${problem.difficulty.charAt(0).toUpperCase()}${problem.difficulty.slice(1)} · ${problem.time} min` : "Check back when new problems arrive"}
          action="Solve"
          onClick={problem && !solvedToday ? () => navigate(`/problems/${problem.id}`) : undefined}
        />
      </ul>
    </section>
  );
};
