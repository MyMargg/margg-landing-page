// libs
import React, { memo, useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { PiCheckCircleDuotone, PiLightningDuotone, PiMinusCircleDuotone, PiXCircleDuotone } from "react-icons/pi";

// components
import BackButton from "../../components/common/BackButton";
import { PrimaryButton, SecondaryButton } from "../../components/common/Button";
import { Skeleton, SkeletonRows } from "../../components/ui/Skeleton";
import { CountUp, cascade } from "../../components/ui/motion";

// services
import { getQuizAttemptSummary } from "../../shims/services/quiz";

// store
import { resetQuizState } from "../../shims/store";

// images
import trophy from "../../images/quiz/trophy-1.png";
import rocket from "../../images/quiz/rocket.png";

const EASE = [0.2, 0.8, 0.2, 1];
const toNumber = (value) => Number.parseFloat(String(value ?? "0")) || 0;

const ScoreRing = ({ percent, passed }) => {
  const r = 58;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid size-40 shrink-0 place-items-center">
      <svg viewBox="0 0 132 132" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx="66" cy="66" r={r} fill="none" stroke="#eee7f9" strokeWidth="11" />
        <motion.circle
          cx="66" cy="66" r={r} fill="none" strokeWidth="11" strokeLinecap="round"
          stroke={passed ? "url(#sumPass)" : "url(#sumRetry)"}
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - Math.min(percent, 100) / 100) }}
          transition={{ duration: 1.3, ease: EASE, delay: 0.2 }}
        />
        <defs>
          <linearGradient id="sumPass" x1="0" x2="1"><stop offset="0" stopColor="#34d399" /><stop offset="1" stopColor="#12805c" /></linearGradient>
          <linearGradient id="sumRetry" x1="0" x2="1"><stop offset="0" stopColor="#f9a8d4" /><stop offset="1" stopColor="#c9264b" /></linearGradient>
        </defs>
      </svg>
      <div className="text-center">
        <p className="text-4xl font-black text-content"><CountUp value={Math.min(Math.round(percent), 100)} suffix="%" /></p>
        <p className="text-xs font-bold text-content-secondary">score</p>
      </div>
    </div>
  );
};

const Stat = ({ icon: Icon, tone, value, label }) => (
  <motion.div variants={cascade.item} className="flex items-center gap-3 rounded-2xl border border-hairline bg-white/80 px-4 py-3">
    <span className="grid size-10 place-items-center rounded-xl" style={{ background: `${tone}1a`, color: tone }} aria-hidden="true">
      <Icon className="size-6" />
    </span>
    <span>
      <span className="block text-xl font-black text-content">{value}</span>
      <span className="block text-xs font-bold text-content-secondary">{label}</span>
    </span>
  </motion.div>
);

const FILTERS = [["all", "All"], ["incorrect", "Incorrect"], ["correct", "Correct"]];

// Result of one attempt, loaded from the URL (/quiz-summary/:attemptId) so it can be reopened from history.
// The API only returns the caller's own attempts.
const QuizSummary = () => {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState("all");

  useEffect(() => () => dispatch(resetQuizState()), [dispatch]);

  useEffect(() => {
    let current = true;
    setData(null);
    setError(false);
    getQuizAttemptSummary(attemptId).then((res) => {
      if (!current) return;
      if (res?.success) setData(res.data);
      else setError(true);
    });
    return () => { current = false; };
  }, [attemptId]);

  const answers = useMemo(() => {
    if (!data) return [];
    const correct = (data.quizSummary?.correctQuestions ?? []).map((q) => ({ ...q, correct: true }));
    const incorrect = (data.quizSummary?.incorrectQuestions ?? []).map((q) => ({ ...q, correct: false }));
    return [...incorrect, ...correct].filter((q) => filter === "all" || (filter === "correct") === q.correct);
  }, [data, filter]);

  if (error) {
    return (
      <div className="surface-card mx-auto mt-10 flex max-w-md flex-col items-center gap-3 rounded-3xl border border-hairline p-10 text-center">
        <p role="alert" className="text-lg font-black text-content">We couldn’t find this quiz result</p>
        <p className="text-sm font-semibold text-content-secondary">It may belong to another account or no longer exist.</p>
        <PrimaryButton buttonText="Go home" onClick={() => navigate("/")} />
      </div>
    );
  }

  if (!data) {
    return (
      <div role="status" aria-label="Loading quiz result" className="mx-auto flex max-w-6xl flex-col gap-6 pb-10">
        <Skeleton className="h-64" />
        <SkeletonRows rows={4} className="h-24" />
      </div>
    );
  }

  const percent = toNumber(data.percentageAchieved);
  const passed = data.isPassed;
  const retake = () => {
    const params = new URLSearchParams({ chapterProgressId: data.chapterProgressId });
    if (data.userCourseId) params.set("userCourseId", data.userCourseId);
    navigate(`/quiz?${params}`);
  };

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 pb-12">
      {/* Hero */}
      <motion.section
        className="relative overflow-hidden rounded-[32px] border border-hairline p-6 md:p-8"
        style={{
          background: passed
            ? "radial-gradient(80% 120% at 100% 0%, rgba(52,211,153,0.18) 0%, transparent 60%), linear-gradient(180deg, #ffffff 0%, #f6f2fd 100%)"
            : "radial-gradient(80% 120% at 100% 0%, rgba(249,168,212,0.22) 0%, transparent 60%), linear-gradient(180deg, #ffffff 0%, #f6f2fd 100%)",
          boxShadow: "var(--sem-utility-card-shadow)",
        }}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: EASE }}
      >
        <div className="mb-5 flex items-center gap-3">
          <BackButton />
          <p className="text-sm font-bold text-content-secondary">
            {data.courseName ? `${data.courseName} · ` : ""}
            {data.completedAt && new Date(data.completedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
          </p>
        </div>
        <div className="flex flex-col items-center gap-8 md:flex-row">
          <ScoreRing percent={percent} passed={passed} />
          <div className="flex-1 text-center md:text-left">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary-shade600">{data.quizTitle}</p>
            <h1 className="mt-1 text-3xl font-black text-content">{passed ? "Great work — you passed!" : "Keep practising — you’re close"}</h1>
            <p className="mt-2 font-semibold text-content-secondary">
              You scored {data.scoreAchieved} / {data.totalScore} · pass mark {data.passingPercentage}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3 md:justify-start">
              <SecondaryButton buttonText="Retake quiz" onClick={retake} disabled={!data.chapterProgressId} />
              <PrimaryButton buttonText="Continue learning" onClick={() => (window.history.state?.idx > 0 ? navigate(-1) : navigate("/"))} />
            </div>
          </div>
          <motion.img
            src={passed ? trophy : rocket}
            alt=""
            className="hidden h-40 w-auto object-contain lg:block"
            initial={{ scale: 0.6, rotate: -10, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 180, damping: 12, delay: 0.35 }}
          />
        </div>
        <motion.div className="mt-7 grid grid-cols-2 gap-3 md:grid-cols-4" variants={cascade.container} initial="hidden" animate="show">
          <Stat icon={PiCheckCircleDuotone} tone="#12805c" value={<CountUp value={data.correctQuestionCount} />} label="Correct" />
          <Stat icon={PiXCircleDuotone} tone="#c9264b" value={<CountUp value={data.incorrectQuestionCount} />} label="Incorrect" />
          <Stat icon={PiMinusCircleDuotone} tone="#7b7b95" value={<CountUp value={data.skippedQuestionCount} />} label="Skipped" />
          <Stat icon={PiLightningDuotone} tone="#5013c0" value={<CountUp value={data.xpPointsAwarded} suffix=" XP" />} label="Earned" />
        </motion.div>
      </motion.section>

      {/* Answers */}
      <section className="surface-card rounded-[32px] border border-hairline p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-black text-content">Your answers</h2>
            <p className="text-sm font-semibold text-content-secondary">Review what you picked for each question.</p>
          </div>
          <div role="tablist" aria-label="Filter answers" className="flex gap-1 rounded-full bg-primary-shade50 p-1">
            {FILTERS.map(([value, label]) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={filter === value}
                onClick={() => setFilter(value)}
                className={`rounded-full px-4 py-1.5 text-sm font-bold transition-colors ${filter === value ? "bg-white text-content shadow-sm" : "text-content-secondary"}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <AnimatePresence mode="wait">
          <motion.ul key={filter} className="mt-6 grid gap-4 md:grid-cols-2" variants={cascade.container} initial="hidden" animate="show" exit={{ opacity: 0 }}>
            {answers.length === 0 && (
              <li className="col-span-full py-8 text-center font-semibold text-content-secondary">Nothing here.</li>
            )}
            {answers.map((item) => (
              <motion.li
                key={item.quizQuestionId}
                variants={cascade.item}
                className={`rounded-2xl border p-4 ${item.correct ? "border-[#bfe8d6]" : "border-[#f6c7d2]"}`}
                style={{ background: item.correct ? "linear-gradient(135deg,#ffffff 40%,#effaf5)" : "linear-gradient(135deg,#ffffff 40%,#fdf1f4)" }}
              >
                <p className="font-bold text-content">{item.questionText}</p>
                <div className={`mt-3 flex items-start gap-2 rounded-xl px-3 py-2 text-sm font-semibold ${item.correct ? "bg-[#e3f6ee] text-[#0f6b4c]" : "bg-[#fde6eb] text-[#a5203f]"}`}>
                  {item.correct ? <PiCheckCircleDuotone className="mt-0.5 size-5 shrink-0" aria-hidden="true" /> : <PiXCircleDuotone className="mt-0.5 size-5 shrink-0" aria-hidden="true" />}
                  <span><span className="sr-only">{item.correct ? "Correct: " : "Incorrect: "}</span>{item.optionText || "No answer"}</span>
                </div>
              </motion.li>
            ))}
          </motion.ul>
        </AnimatePresence>
      </section>
    </div>
  );
};

export default memo(QuizSummary);
