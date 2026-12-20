// Story stops that play a short scene with the real student-web components (src/landing/app): Today's plan
// working through a day, the community feed with Margo answering, and the Daily Recall level map.
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { TodayPlan } from "../app/components/home/TodayPlan";
import PostCard from "../app/components/community/PostCard";
import Owl from "../app/components/community/margo/Owl";
import LevelMap from "../app/components/recall/LevelMap";
import "../app/components/recall/recall.css";
import { cascade } from "../app/components/ui/motion";
import { AppCanvas, Fit } from "./appWidgets";

const EASE = [0.2, 0.8, 0.2, 1];
const noop = () => {};
const minutesAgo = (n) => new Date(Date.now() - n * 60000).toISOString();

/** Steps through `count` scenes every `ms` while the stop is on screen, starting again each time it comes back. */
const useScene = (on, count, ms) => {
  const [step, setStep] = useState(0);
  const [wasOn, setWasOn] = useState(on);
  if (on !== wasOn) { setWasOn(on); setStep(0); } // React's "reset state when a prop changes", without an extra effect pass
  useEffect(() => {
    if (!on) return undefined;
    const timer = setInterval(() => setStep((s) => (s + 1) % count), ms);
    return () => clearInterval(timer);
  }, [on, count, ms]);
  return step;
};

// ── Today's plan: a lesson first, then today's Daily Recall level, then the problem of the day ──────────────────
const problems = [{ id: 7, title: "Valid parentheses", difficulty: "easy", time: 15, userStatus: "open" }];
const freezes = { held: 1, max: 2 };
const course = { courseTitle: "Backend & APIs", currentChapter: { chapterId: 31, title: "Routes and middleware in Express" } };
const DAY = [
  {
    course,
    data: {
      streak: { currentStreak: 11, todayDone: false, freezes },
      quizzes: [{ id: 4, title: "HTTP basics", isCompleted: false, questionCount: 10, timeLimit: 8 }],
      history: [], problems, recall: { pending: { flashcards: 1 } },
    },
  },
  {
    course: null,
    data: {
      streak: { currentStreak: 12, todayDone: true, freezes },
      quizzes: [{ id: 4, title: "HTTP basics", isCompleted: true, questionCount: 10, bestScorePercent: 90 }],
      history: [{ completedAt: new Date().toISOString() }], problems, recall: { available: true, level: 14, xp: 10, pending: {} },
    },
  },
  {
    course: null,
    data: {
      streak: { currentStreak: 12, todayDone: true, freezes },
      quizzes: [{ id: 4, title: "HTTP basics", isCompleted: true, questionCount: 10, bestScorePercent: 90 }],
      history: [{ completedAt: new Date().toISOString() }], problems, recall: { countedToday: true, level: 14, xp: 10, pending: {} },
    },
  },
];

export function TodayLiveApp({ on }) {
  const step = useScene(on, DAY.length, 3600);
  const { data, course: current } = DAY[step];
  return (
    <div className="h-full p-5">
      <Fit width={760} align="center">
        <AppCanvas>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={step} initial={{ opacity: 0, y: 14, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -10, filter: "blur(6px)" }} transition={{ duration: 0.45, ease: EASE }}>
              <TodayPlan data={data} course={current} onResume={noop} onOpen={noop} />
            </motion.div>
          </AnimatePresence>
        </AppCanvas>
      </Fit>
    </div>
  );
}

// ── Community: a question arrives, gets answered and cheered; Margo answers from a finished chapter ─────────────
const space = { name: "Backend & APIs" };
const NONE = []; // the API always sends myReactions; one shared empty list keeps Reactions from resetting every render
const FEED = [
  { id: 2, type: "win", title: "Deployed my first API to the cloud!", body: "Took three tries, but the health check is finally green.", author: { name: "Ananya Rao" }, space, createdAt: minutesAgo(42), replyCount: 6, reactions: { congrats: 14, helpful: 3 }, myReactions: NONE },
  { id: 3, type: "resource", title: "One-page cheat sheet for HTTP status codes", body: "2xx, 3xx, 4xx and 5xx with an example of each.", author: { name: "Karthik S" }, space, createdAt: minutesAgo(180), replyCount: 2, reactions: { helpful: 21, thanks: 8 }, myReactions: NONE, chapter: { title: "Status codes and errors" } },
];
const ANSWERED = { helpful: 4 };
const UNANSWERED = {};
const question = (answered) => ({
  id: 1, type: "question", title: "Why does my Express route run twice?", body: "I see two logs for every request to /orders. Is the middleware calling next() twice?",
  author: { name: "Rahul Verma" }, space, createdAt: minutesAgo(0), replyCount: answered ? 2 : 0, answered,
  reactions: answered ? ANSWERED : UNANSWERED, myReactions: NONE, chapter: { title: "Routes and middleware in Express" },
});

const MargoChat = ({ step }) => (
  <div className="mt-4 min-h-[9.5rem] rounded-3xl bg-[linear-gradient(160deg,#300b73,#1c0743)] p-4 text-white">
    <div className="flex items-start gap-3">
      <Owl mood={step < 2 ? "idle" : step === 2 ? "thinking" : "happy"} className="size-16 shrink-0" />
      <div className="min-w-0 flex-1 space-y-2">
        <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-white/15 px-3 py-2 text-sm font-bold">What does next() do in middleware?</p>
        <AnimatePresence mode="wait">
          {step < 3 ? (
            <motion.p key="dots" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex w-fit gap-1 rounded-2xl rounded-bl-md bg-white px-3 py-3" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <motion.span key={i} className="size-1.5 rounded-full bg-primary-shade500" animate={{ y: [0, -4, 0] }} transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }} />
              ))}
            </motion.p>
          ) : (
            <motion.div key="answer" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }}
              className="rounded-2xl rounded-bl-md bg-white px-3 py-2.5 text-sm font-semibold text-content">
              It hands the request to the next handler. Call it once, or send a response, but not both.
              <span className="mt-2 flex w-fit items-center gap-1.5 rounded-full bg-primary-shade50 px-2.5 py-1 text-xs font-bold text-primary-shade700">
                Watch at 4:12 · Routes and middleware
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  </div>
);

export function CommunityApp({ on }) {
  // 0 a question arrives · 1 Margo thinks · 2 Margo answers · 3 a classmate answers it and it gets cheered
  const step = useScene(on, 4, 1900);
  return (
    <div className="h-full p-5">
      <Fit width={600} align="center">
        <AppCanvas>
          <div className="mb-3 flex items-baseline justify-between px-1">
            <p className="text-lg font-black">Community</p>
            <p className="text-xs font-bold text-content-secondary">Your college · Backend & APIs</p>
          </div>
          <motion.div key={on ? "on" : "off"} className="flex flex-col gap-3" variants={cascade.container} initial="hidden" animate="show">
            {[question(step === 3), ...FEED].map((post) => <PostCard key={post.id} post={post} showSpace={false} />)}
          </motion.div>
          <MargoChat step={step + 1} />
        </AppCanvas>
      </Fit>
    </div>
  );
}

// ── Daily Recall: the level map, three levels into Word power, today's level open ───────────────────────────────
const WORLDS = ["Warm up", "Word power"];
const TODAY_GAMES = ["match", "memory", "gap"];
const STARS = [3, 3, 2, 3, 3, 2, 3, 3, 3, 3, 3, 2, 3];
const recallStatus = {
  available: true, level: 14, xp: 10, dueItems: 3, pending: {},
  levels: Array.from({ length: 20 }, (_, i) => ({
    level: i + 1, world: WORLDS[Math.floor(i / 10)], stars: STARS[i] ?? 0, interview: i % 5 === 4, games: TODAY_GAMES, timed: false,
  })),
};

export function RecallApp({ on }) {
  return (
    <div className="recall-arena flex h-full flex-col p-5 text-white">
      <Fit width={760} align="center">
        <div className="px-2 py-4"><LevelMap key={on ? "on" : "off"} status={recallStatus} onPlay={noop} onHome={noop} /></div>
      </Fit>
    </div>
  );
}
