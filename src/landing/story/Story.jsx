import { Suspense, lazy, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Reveal, SectionHead } from "../ui";
import {
  CodeW,
} from "./widgets";
// The app moments load after the page: they are drawn in the browser only (below), so they stay out of the first load.
const fromApp = (name) => lazy(() => import("./appWidgets").then((m) => ({ default: m[name] })));
const fromLive = (name) => lazy(() => import("./liveWidgets").then((m) => ({ default: m[name] })));
const [RoadmapApp, CourseApp, DiscussApp, FlashApp, QuizApp, InterviewApp, StreakApp, BadgeApp, LeaderApp, CertApp] =
  ["RoadmapApp", "CourseApp", "DiscussApp", "FlashApp", "QuizApp", "InterviewApp", "StreakApp", "BadgeApp", "LeaderApp", "CertApp"].map(fromApp);
const [CommunityApp, RecallApp, TodayLiveApp] = ["CommunityApp", "RecallApp", "TodayLiveApp"].map(fromLive);

// Every stop is a feature that ships in the student web app (student-web: tourSteps, services/*, components/*).
const CHAPTERS = ["Learn", "Revise", "Practise", "Stay on track"];
const STEPS = [
  { ch: 0, W: RoadmapApp, title: "A roadmap built for you", body: "Answer a few questions about where you want to go. MARGG picks your career roadmap and lays out every course on it, in order. Finish a course and your avatar hops to the next one.", points: ["Career questions → personalised roadmap", "Starter Kit, Courses and Add Ons, in order", "The next course unlocks the moment you land on it"] },
  { ch: 0, W: CourseApp, title: "Weekly modules, released by your college", body: "Each week opens a new module of short videos, readings and resources. Finish one week and the next unlocks, on your college’s schedule.", points: ["Secure video lessons and reading chapters", "Resources, assignments and course reviews", "Know the moment a new week unlocks"] },
  { ch: 0, W: DiscussApp, title: "Ask, answer and take notes", body: "Every chapter has its own discussion. Ask a question, mention a classmate, react, and get answers from your tutor. Your notes sit right next to the lesson.", points: ["Chapter discussions with @mentions and reactions", "Replies from tutors and classmates", "Private notes on every chapter"] },
  { ch: 0, W: CommunityApp, title: "A community for your college", body: "Ask a question, share a win or post a resource. Classmates and tutors answer, and Margo, the community owl, answers from the chapters you have finished.", points: ["Questions, wins and resources in one feed", "Margo answers with the exact video moment", "Accepted answers earn XP"] },
  { ch: 1, W: FlashApp, title: "Flashcards for every module", body: "Flip, revise and save the tricky ones. New sets unlock as you finish a module’s topics.", points: ["Sets for every module on your roadmap", "Save cards to revise later", "Counts toward your daily streak"] },
  { ch: 1, W: QuizApp, title: "Quizzes that tell you what stuck", body: "Test yourself after each chapter. See your score straight away, review every answer and earn XP.", points: ["Instant score and full answer summary", "Quiz history for every attempt", "XP for every quiz you pass"] },
  { ch: 1, W: RecallApp, title: "Daily Recall, a level a day", body: "When nothing new is left, Daily Recall keeps the streak alive: three quick games from your finished chapters, plus interview English. Every fifth level is an interview round.", points: ["Eight games: match, memory, fill the blank and more", "Questions come back just before you forget them", "1,000+ English and interview questions"] },
  { ch: 2, W: CodeW, title: "Real coding practice", body: "Solve problems in your browser in JavaScript, Python, C, C++ or Java. Run on the examples, then submit to check every hidden test.", points: ["5 languages, starter code included", "Run examples, submit against every test", "Your full submission history"] },
  { ch: 2, W: InterviewApp, title: "AI mock interviews with MARK", body: "Meet MARK, your interviewer. He asks questions for the role you choose, listens while you answer out loud, and gives honest feedback on every answer.", points: ["Questions for your chosen role", "Answer by speaking, transcribed for you", "Feedback on every answer"] },
  { ch: 3, W: TodayLiveApp, title: "A plan for today", body: "Home says exactly what to do next. New lessons come first, then today’s Daily Recall level, then the problem of the day. Any one of them keeps the streak.", points: ["The one thing to do next, always on top", "A streak ring that earns freezes for missed days", "Focus timer and notifications for what’s new"] },
  { ch: 3, W: StreakApp, title: "Streaks that keep you going", body: "Learn something every day. A lesson, a quiz or a flashcard set counts. Your calendar shows every day you showed up.", points: ["Daily streak on India time", "Streak calendar and weekly summary", "A celebration when today is done"] },
  { ch: 3, W: BadgeApp, title: "XP, levels and badges", body: "Everything you do earns XP. Level up and unlock badges like Fast Finisher and Problem Solver, each with its own animation and sound.", points: ["XP and levels for real progress", "Badge ladders with celebrations", "All of it in My Achievements"] },
  { ch: 3, W: LeaderApp, title: "A leaderboard for your college", body: "See where you stand among classmates and climb by learning, practising and keeping your streak.", points: ["Ranked by XP within your college", "Your rank on Home", "Analytics on your own progress"] },
  { ch: 3, W: CertApp, title: "Certificates you can share", body: "Finish a course and your certificate is generated on the spot. Download the PDF, then watch your avatar hop to the next course on your roadmap.", points: ["Certificate PDF for every course", "All certificates on your profile", "The next course unlocks as you land"] },
];

// The app moments are decorative (inert, aria-hidden) and full of sample data, so they render in the browser
// only: crawlers index the real walkthrough text, not sample names or the app's own headings.
const noop = () => () => {};
const useOnClient = () => useSyncExternalStore(noop, () => true, () => false);

export default function Story() {
  const client = useOnClient();
  const section = useRef(null);
  const [near, setNear] = useState(false);
  const [active, setActive] = useState(0);
  const steps = useRef([]);

  // Fetch the app moments on the first scroll (the walkthrough starts a screen down) or once it is in view, so they
  // never compete with the first paint.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && go());
    const go = () => { setNear(true); io.disconnect(); window.removeEventListener("scroll", go); };
    io.observe(section.current);
    window.addEventListener("scroll", go, { passive: true });
    return go;
  }, []);

  // The stop crossing the middle of the viewport is the active one.
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setActive(Number(e.target.dataset.i));
    }, { rootMargin: "-50% 0px -50% 0px" });
    steps.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  const chapter = STEPS[active].ch;

  return (
    <section ref={section} id="story" className="section relative" aria-labelledby="story-title">
      <div className="wrap">
        <SectionHead index="01" label="Inside the web app" id="story-title"
          title={<>Everything a student needs. <span className="text-route">In one place.</span></>}>
          {STEPS.length} moments from the MARGG student web app, from the first roadmap to the first certificate. All of it is live today.
        </SectionHead>

        <div className="mt-16 grid gap-10 lg:mt-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:gap-16">
          {/* Stops */}
          <ol className="flex min-w-0 flex-col">
            {STEPS.map(({ ch, W, title, body, points }, i) => {
              const first = i === 0 || STEPS[i - 1].ch !== ch;
              return (
                <li key={title} ref={(el) => (steps.current[i] = el)} data-i={i}
                  className={`relative flex min-w-0 flex-col justify-center py-10 lg:min-h-[72vh] lg:py-0 lg:pl-8`}>
                  <span aria-hidden="true" className={`absolute inset-y-[20%] left-0 hidden w-1 rounded-full transition-all duration-500 lg:block ${active === i ? "bg-gradient-to-b from-violet-400 to-violet-600 opacity-100" : "bg-white/10 opacity-100"}`} />
                  {first && <p className="label mb-6 text-violet-400">{String(ch + 1).padStart(2, "0")} — {CHAPTERS[ch]}</p>}
                  <h3 className={`text-[clamp(1.75rem,3.2vw,2.6rem)] font-black leading-[1.05] tracking-[-0.03em] transition-colors duration-500 ${active === i ? "text-white" : "lg:text-violet-200"}`}>{title}</h3>
                  <p className="mt-4 max-w-lg text-lg leading-relaxed text-violet-200/70">{body}</p>
                  <ul className="mt-6 space-y-2.5">
                    {points.map((p) => (
                      <li key={p} className="flex items-start gap-3 text-[0.98rem] text-violet-100/85">
                        <span className="mt-2 size-1.5 shrink-0 rounded-full bg-violet-400" />{p}
                      </li>
                    ))}
                  </ul>
                  {/* Phones and tablets: the moment sits under its text */}
                  <div className="stage-frame relative mt-8 h-[30rem] overflow-hidden lg:hidden" aria-hidden="true" inert>
                    {client && near && <Suspense fallback={null}><W on={active === i} /></Suspense>}
                  </div>
                </li>
              );
            })}
          </ol>

          {/* Desktop: one pinned stage that changes with the active stop */}
          <div className="hidden min-w-0 lg:block">
            <div className="sticky top-[calc(var(--nav-h)+5vh)] h-[calc(90vh-var(--nav-h))]">
              <Reveal className="stage-frame relative flex h-full flex-col overflow-hidden" aria-hidden="true" inert>
                <div className="flex items-center justify-between px-6 pt-5">
                  <div className="flex gap-1.5">
                    {CHAPTERS.map((c, i) => (
                      <span key={c} className={`rounded-full px-3 py-1 text-xs font-bold transition-colors duration-500 ${i === chapter ? "bg-white text-ink" : "text-violet-300/50"}`}>{c}</span>
                    ))}
                  </div>
                  <span className="label text-violet-300/60">{String(active + 1).padStart(2, "0")} / {STEPS.length}</span>
                </div>
                <div className="relative flex-1">
                  {STEPS.map(({ W, title }, i) => (
                    <div key={title} className={`absolute inset-0 transition-[opacity,transform,filter] duration-700 ease-[var(--ease-out-expo)] ${active === i ? "opacity-100" : "pointer-events-none scale-[0.97] opacity-0 blur-sm"}`}>
                      {client && near && <Suspense fallback={null}><W on={active === i} /></Suspense>}
                    </div>
                  ))}
                </div>
                <div className="mx-6 mb-5 h-1 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-gradient-to-r from-violet-600 to-violet-300 transition-[width] duration-700" style={{ width: `${((active + 1) / STEPS.length) * 100}%` }} />
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
