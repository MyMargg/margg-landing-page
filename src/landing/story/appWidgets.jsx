// Story stops built from the real student-web components (src/landing/app, see its README), fed sample data
// through the same service calls they make in the app. `on` remounts them so their own animations replay.
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import RoadmapPath from "../app/components/roadmapJourney/RoadmapPath";
import { Greeting, StatTiles, TodayPlan, useHomeData } from "../app/components/home/HomeWidgets";
import LeaderboardList from "../app/components/leaderboard/LeaderboardList";
import BadgesXPBarV2 from "../app/components/milestones/BadgesXPBarV2";
import { AnimatePresence, motion } from "motion/react";
import { IoChevronBack } from "react-icons/io5";
import { CardFace, RoundButton } from "../app/components/interview-prep/FlashCardFace";
import ChapterOverview from "../app/components/courses/ChapterOverview";
import CourseProgress from "../app/components/courses/CourseProgress";
import CourseComments from "../app/components/courses/courseComments/CourseComments";
import QuizSummary from "../app/containers/quiz/QuizSummary";
import MarkFigure from "../app/modules/mockInterview/components/MarkFigure";
import { achievements, leaderboard } from "../app/shims/sample";
import "../app/modules/mockInterview/mockInterview.css";
import certificateImage from "../app/images/certificate-sample.jpg";
import { Download, Play, Trophy } from "../icons";

/** Renders children at their natural size (`width` in px) and scales them down to fit the box, like a screenshot. */
export function Fit({ width, children, className = "", align = "top" }) {
  const outer = useRef(null);
  const inner = useRef(null);
  const [scale, setScale] = useState(1);
  const [top, setTop] = useState(0);
  useLayoutEffect(() => {
    const measure = () => {
      const o = outer.current, i = inner.current;
      if (!o || !i || !o.clientHeight || !i.scrollHeight) return; // hidden copy (phones vs desktop): nothing to fit
      // Up to 1.6× so 4K and ultrawide stages fill out, like a sharp screenshot scaled to the frame.
      const s = Math.min(1.6, o.clientWidth / width, o.clientHeight / i.scrollHeight);
      setScale(s);
      setTop(align === "center" ? Math.max(0, (o.clientHeight - i.scrollHeight * s) / 2) : 0);
    };
    measure();
    document.fonts?.ready.then(measure);
    const ro = new ResizeObserver(measure);
    ro.observe(outer.current);
    ro.observe(inner.current);
    return () => ro.disconnect();
  }, [width, align]);
  return (
    <div ref={outer} className={`relative h-full w-full overflow-hidden ${className}`}>
      <div ref={inner} className="absolute left-1/2 origin-top" style={{ width, top, transform: `translateX(-50%) scale(${scale})` }}>
        {children}
      </div>
    </div>
  );
}

/** The student app's page background, so light components sit on what they sit on in the app. */
const AppCanvas = ({ children, className = "" }) => (
  <div className={`rounded-[1.75rem] bg-[linear-gradient(180deg,#f7f3fd_0%,#ede4fa_100%)] p-5 text-content shadow-[0_30px_70px_-30px_rgba(0,0,0,0.9)] ${className}`}>{children}</div>
);

// The sample learner has finished Programming Essentials and Frontend with React; Backend & APIs is next.
const COURSES = [
  { roadmapCourseId: 1, title: "Programming Essentials", totalModules: 6, done: true, section: "Starter Kit" },
  { roadmapCourseId: 2, title: "Frontend with React", totalModules: 8, done: true, section: "Courses" },
  { roadmapCourseId: 3, title: "Backend & APIs", totalModules: 7, done: false, section: "Courses" },
  { roadmapCourseId: 4, title: "Databases & SQL", totalModules: 5, done: false, section: "Courses" },
];

/** Milestones → roadmap card (components/milestones/RoadMapCard.jsx), with the course-completion hop. */
export function RoadmapApp({ on }) {
  return (
    <div className="h-full p-5">
      <Fit width={460}>
        <div className="overflow-hidden rounded-4xl px-6 pb-8 pt-7 text-white shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)]"
          style={{ background: "linear-gradient(180deg, #300b73 0%, #1c0743 96%)" }}>
          <h2 className="mb-6 text-center text-2xl font-black">Full-Stack Developer</h2>
          <RoadmapPath key={on ? "on" : "off"} courses={COURSES} currentIndex={2} hopFrom={1} autoScroll={false} />
          <span className="mx-auto mt-8 flex w-fit rounded-full bg-primary-shade600 px-14 py-3 text-sm font-bold tracking-wide">View Roadmap</span>
        </div>
      </Fit>
    </div>
  );
}

/** Home hero (components/home/HomeWidgets Greeting) with the 30-day streak skyline (StreakHeatmap). */
function StreakInner() {
  const data = useHomeData();
  return <Greeting data={data} />;
}
export function StreakApp({ on }) {
  return (
    <div className="h-full p-5">
      <Fit width={720} align="center"><StreakInner key={on ? "on" : "off"} /></Fit>
    </div>
  );
}

/** Home: stat tiles and Today's plan (components/home/HomeWidgets StatTiles + TodayPlan). */
const COURSE = { courseTitle: "Full-Stack Web Development", currentChapter: { chapterId: 8, title: "Error-handling middleware" } };
function TodayInner() {
  const data = useHomeData();
  const noop = () => {};
  return (
    <div className="flex flex-col gap-4">
      <StatTiles data={data} />
      <TodayPlan data={data} course={COURSE} onResume={noop} onOpen={noop} />
    </div>
  );
}
export function TodayApp({ on }) {
  return (
    <div className="h-full p-5">
      <Fit width={600} align="center"><AppCanvas><TodayInner key={on ? "on" : "off"} /></AppCanvas></Fit>
    </div>
  );
}

/** Leaderboard (components/leaderboard/LeaderboardList), the sample learner marked "You". */
export function LeaderApp({ on }) {
  return (
    <div className="h-full p-5">
      <Fit width={560} align="center">
        <AppCanvas>
          <div className="mb-4 flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-2xl bg-[#fff6db] text-[#b88a00]"><Trophy className="size-6" /></span>
            <div><p className="text-lg font-black">Leaderboard</p><p className="text-xs font-bold text-content-secondary">Your college · this month</p></div>
          </div>
          <LeaderboardList key={on ? "on" : "off"} items={leaderboard} />
        </AppCanvas>
      </Fit>
    </div>
  );
}

/** Badge unlock moment + the real XP bar (components/milestones/BadgesXPBarV2). */
export function BadgeApp({ on }) {
  return (
    <div className={`w ${on ? "w-on" : ""} flex h-full flex-col items-center justify-center gap-6 p-6`}>
      <div className="relative grid size-52 place-items-center">
        <div className="burst absolute inset-0" />
        <div className="medal relative grid size-32 place-items-center rounded-full bg-[conic-gradient(from_200deg,#ffe08a,#d5aa28,#ffe08a,#b095e3,#ffe08a)] p-1.5 shadow-[0_20px_50px_-10px_rgba(213,170,40,0.8)]">
          <div className="grid size-full place-items-center rounded-full bg-gradient-to-br from-violet-600 to-violet-900 text-[#ffe08a]"><Trophy className="size-12" /></div>
        </div>
      </div>
      <div className="a-rise text-center" style={{ "--d": "500ms" }}>
        <p className="text-xs font-black uppercase tracking-[0.2em] text-[#ffe08a]">Badge unlocked</p>
        <p className="mt-1 text-3xl font-black text-white">Problem Solver</p>
      </div>
      <div className="a-rise w-full max-w-lg" style={{ "--d": "700ms" }}>
        <AppCanvas className="!p-3"><BadgesXPBarV2 key={on ? "on" : "off"} achievements={achievements} /></AppCanvas>
      </div>
    </div>
  );
}

// MARK as on the app's AI mock interview home (modules/mockInterview/components/Home.jsx → hero-mark): he waves
// hello, then settles and watches the visitor (eyes follow the pointer, blinking on the app's own cycle).
export function InterviewApp({ on }) {
  const mark = useRef(null);
  const box = useRef(null);
  // Unique per instance: MARK's SVG gradients are looked up by id, and the stop renders on phones and desktop.
  const markId = `mk${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [bubble, setBubble] = useState("Hi! I’m MARK 👋");
  useEffect(() => {
    if (!on) return undefined;
    const look = (event) => {
      const el = box.current;
      const r = el?.getBoundingClientRect();
      if (!r) return;
      const near = (value, size) => Math.max(-1, Math.min(1, value / size));
      el.style.setProperty("--look-x", `${near(event.clientX - r.left - r.width / 2, innerWidth / 2) * 9}px`);
      el.style.setProperty("--look-y", `${near(event.clientY - r.top - r.height / 3, innerHeight / 2) * 6}px`);
    };
    const greet = setTimeout(() => { setBubble("Hi! I’m MARK 👋"); mark.current?.set("greeting"); }, 0);
    const watch = setTimeout(() => { setBubble("Ready when you are."); mark.current?.set("idle"); }, 2600);
    window.addEventListener("pointermove", look, { passive: true });
    return () => { clearTimeout(greet); clearTimeout(watch); window.removeEventListener("pointermove", look); mark.current?.set("idle"); };
  }, [on]);
  return (
    <div className="mi h-full p-5">
      <div className="hero relative grid h-full place-items-center p-6" style={{ gridTemplateColumns: "1fr" }}>
        <div className="stars" aria-hidden="true" />
        <div ref={box} className="hero-mark h-full w-full">
          <div className="orbit" aria-hidden="true"><i /><i /><i /></div>
          <MarkFigure ref={mark} id={markId} initial="happy" />
          <p key={bubble} className="bubble">{bubble}</p>
        </div>
      </div>
    </div>
  );
}

/** The certificate service-core generates (api/v1/helpers/certificate-pdf.js), rendered for the sample learner. */
export function CertApp({ on }) {
  return (
    <div className={`w ${on ? "w-on" : ""} flex h-full flex-col items-center justify-center gap-6 p-6`}>
      <div className="a-rise relative w-full overflow-hidden rounded-2xl bg-white shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)]" style={{ "--d": "0ms" }}>
        <img src={certificateImage} alt="" width="1400" height="990" loading="lazy" decoding="async" className="block w-full" />
        <div className="shimmer pointer-events-none absolute inset-0" />
      </div>
      <div className="a-rise flex gap-3" style={{ "--d": "400ms" }}>
        <span className="btn btn-primary !min-h-10 !text-sm"><Download className="size-4" /> Download PDF</span>
        <span className="btn btn-ghost !min-h-10 !text-sm">Next course →</span>
      </div>
    </div>
  );
}

// Flashcards practice screen (FlashCardCard.jsx → Practice), rebuilt around the real CardFace and RoundButton.
const CARDS = [
  { id: 1, question: "What is a closure in JavaScript?", answer: "A function that remembers the variables from the scope where it was created.", chapterName: "Scope and closures", courseTitle: "JavaScript Essentials" },
  { id: 2, question: "What does useEffect’s dependency array do?", answer: "It re-runs the effect only when one of the listed values changes.", chapterName: "React hooks", courseTitle: "Frontend with React" },
  { id: 3, question: "When is an HTTP method idempotent?", answer: "When sending the same request twice leaves the server in the same state as sending it once.", chapterName: "REST basics", courseTitle: "Backend & APIs" },
];
export function FlashApp({ on }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [saved, setSaved] = useState(() => new Set());
  useEffect(() => {
    if (!on) return undefined;
    const timers = [];
    const at = (ms, fn) => timers.push(setTimeout(fn, ms));
    const cycle = (start, i) => {
      at(start, () => { setIndex(i); setFlipped(false); });
      at(start + 1500, () => setFlipped(true));
      if (i === 0) at(start + 2600, () => setSaved(new Set([CARDS[0].id])));
    };
    cycle(0, 0); cycle(3800, 1); cycle(7600, 2);
    at(11400, () => { setIndex(0); setFlipped(false); setSaved(new Set()); });
    return () => timers.forEach(clearTimeout);
  }, [on]);
  const card = CARDS[index];
  return (
    <div className="h-full p-5">
      <Fit width={520} align="center">
        <div className="overflow-hidden rounded-[1.75rem] pb-6" style={{ background: "linear-gradient(180deg,#f6f3fe 0%,#ede6fb 100%)" }}>
          <header className="mx-4 flex items-center gap-4 rounded-b-[32px] border border-primary-shade200 bg-white/90 px-6 py-4">
            <span className="grid size-10 place-items-center rounded-full text-2xl text-primary-shade500"><IoChevronBack /></span>
            <div className="min-w-0">
              <p className="text-xl font-black text-primary-shade500">Flashcards</p>
              <p className="truncate text-sm font-bold text-content-secondary">Full-Stack Developer · Module 3</p>
            </div>
            <div className="ml-auto flex w-1/3 gap-1">
              {CARDS.map((c, i) => (
                <span key={c.id} className="h-1.5 flex-1 overflow-hidden rounded-full bg-primary-shade50">
                  <motion.span className="block h-full rounded-full bg-[linear-gradient(90deg,#b095e3,#5013c0)]" animate={{ width: i < index ? "100%" : i === index ? "45%" : "0%" }} />
                </span>
              ))}
            </div>
          </header>
          <div className="relative mx-auto mt-8 h-[420px] w-[360px]">
            {[-1, 1].map((side) => CARDS[index + side] && (
              <motion.div key={`peek-${CARDS[index + side].id}`} className="pointer-events-none absolute inset-0 opacity-40" initial={false}
                animate={{ x: side * 150, scale: 0.92, rotate: side * 2 }} transition={{ type: "spring", stiffness: 220, damping: 26 }}>
                <CardFace card={CARDS[index + side]} />
              </motion.div>
            ))}
            <AnimatePresence initial={false} mode="popLayout">
              <motion.div key={card.id} className="absolute inset-0 z-10 drop-shadow-[0_24px_40px_rgba(48,11,115,0.18)]"
                initial={{ x: 200, opacity: 0, scale: 0.9, rotate: 4 }} animate={{ x: 0, opacity: 1, scale: 1, rotate: 0 }}
                exit={{ x: -200, opacity: 0, scale: 0.9, rotate: -4 }} transition={{ type: "spring", stiffness: 260, damping: 26 }}>
                <CardFace card={card} interactive flipped={flipped} saved={saved.has(card.id)} onSave={() => {}} onFlip={() => setFlipped((f) => !f)} />
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="mt-6 flex justify-center">
            <div className="flex items-center gap-5 rounded-full border border-white/70 bg-white/70 px-3 py-2 shadow-[0_18px_40px_-20px_rgba(48,11,115,0.45)]">
              <RoundButton label="Previous card" disabled={index === 0}>←</RoundButton>
              <span className="min-w-20 text-center text-base font-black tabular-nums text-content">{index + 1} / {CARDS.length}</span>
              <RoundButton label="Next card" primary>→</RoundButton>
            </div>
          </div>
        </div>
      </Fit>
    </div>
  );
}

// Chapter page: the lesson, its Overview tab (ChapterOverview) and My Progress (CourseProgress), as in the app.
const SUMMARY = {
  totalModules: 8, completedModules: 2.6,
  contentTotals: { video: { total: 38, completed: 14 }, document: { total: 22, completed: 9 }, quiz: { total: 8, completed: 3 } },
};
const MODULES = [
  { moduleOverallSummary: { isModuleCompleted: true } },
  { moduleOverallSummary: { isModuleCompleted: true } },
  { moduleOverallSummary: { moduleCompletionPercent: 60 } },
];
export function CourseApp({ on }) {
  return (
    <div className="h-full p-5">
      <Fit width={560} align="center">
        <AppCanvas className="flex flex-col gap-4">
          <div className="relative aspect-[16/8] overflow-hidden rounded-2xl bg-[radial-gradient(120%_120%_at_20%_10%,#3c0e90,#1c0743_60%,#090215)]">
            <span className="absolute inset-0 m-auto grid size-14 place-items-center rounded-full bg-white/15 text-white backdrop-blur"><Play className="size-6" /></span>
            <span className="absolute left-4 top-4 rounded-lg bg-black/30 px-2.5 py-1 text-xs font-bold text-white">Week 3 · Chapter 7</span>
            <span className="absolute inset-x-4 bottom-4 h-1 rounded-full bg-white/20"><span className="margg-progress-fill block h-full w-[64%] rounded-full bg-white" /></span>
          </div>
          <div key={on ? "on" : "off"} className="flex flex-col gap-4">
            <div className="rounded-2xl bg-white/70 px-4">
              <ChapterOverview title="Error-handling middleware" courseTitle="Full-Stack Web Development" sectionTitle="REST APIs with Express"
                contentType="video" completionPercent={64}
                description="Catch errors in one place, return clean JSON to the client, and keep stack traces out of responses." />
            </div>
            <CourseProgress moduleData={MODULES} courseSummary={SUMMARY} />
          </div>
        </AppCanvas>
      </Fit>
    </div>
  );
}

/** Chapter discussion (components/courses/courseComments/CourseComments): mentions, tutor replies, likes, replies. */
export function DiscussApp({ on }) {
  return (
    <div className="h-full p-5">
      <Fit width={560} align="center">
        <AppCanvas>
          <CourseComments key={on ? "on" : "off"} chapterId={7} roadmapCourseId={3} />
        </AppCanvas>
      </Fit>
    </div>
  );
}

/** Quiz result page (containers/quiz/QuizSummary): score ring, stats, XP and every answer to review. */
export function QuizApp({ on }) {
  return (
    <div className="h-full p-5">
      <Fit width={760}>
        <AppCanvas className="!pt-6"><QuizSummary key={on ? "on" : "off"} /></AppCanvas>
      </Fit>
    </div>
  );
}
