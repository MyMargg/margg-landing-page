import { Panel, Reveal, SectionHead } from "../ui";
import { Cards, Chart, Code, Compass, Flame, Phone, Sparkle } from "../icons";

// The complete list of what ships in the student web app today (student-web routes, services and components).
const GROUPS = [
  { icon: Compass, title: "Start", items: ["Sign in with your college code and an emailed OTP", "Career questions that pick your roadmap", "Welcome video and a guided product tour", "Your details, confirmed once"] },
  { icon: Sparkle, title: "Learn", items: ["Career roadmaps with every course in order", "Weekly modules released by your college", "Secure video lessons", "Reading chapters and resources", "Assignments", "Tutor info, reviews and FAQs", "Chapter discussions with mentions and reactions", "Private notes on every chapter"] },
  { icon: Cards, title: "Revise", items: ["Flashcards for every module", "Saved flashcards", "Quizzes after every chapter", "Quiz summaries and full history"] },
  { icon: Code, title: "Practise", items: ["Coding problems in JavaScript, Python, C, C++ and Java", "Run on examples, submit against every test", "Submission history", "AI mock interviews with MARK", "Spoken answers, transcribed for you", "Instant feedback on every answer"] },
  { icon: Flame, title: "Stay on track", items: ["Daily streak on India time", "Streak calendar and weekly summary", "Today’s plan: three small wins", "Focus timer", "Notifications for modules, replies and badges"] },
  { icon: Chart, title: "Progress", items: ["XP and levels", "Badge ladders with unlock celebrations", "College leaderboard", "Your learning analytics", "Course certificates as PDF", "My Achievements on your profile"] },
];
const SOON = [
  { icon: Phone, title: "iOS and Android apps", body: "Native apps, designed and in development." },
  { icon: Sparkle, title: "Community", body: "Study with peers across colleges. Join the waitlist inside the app." },
];

export default function Index() {
  const total = GROUPS.reduce((n, g) => n + g.items.length, 0);
  return (
    <section id="features" className="section relative" aria-labelledby="index-title">
      <div className="wrap">
        <SectionHead index="02" label="The full list" id="index-title"
          title={<>{total} features. <span className="text-route">All live today.</span></>}>
          Everything below ships in the MARGG student web app right now. What’s still being built is marked as coming soon.
        </SectionHead>

        <div className="mt-16 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {GROUPS.map(({ icon: I, title, items }, gi) => (
            <Reveal key={title} delay={gi * 70}>
              <Panel className="h-full p-7">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-xl bg-violet-600/90 text-white shadow-[0_10px_24px_-10px_#5013c0]"><I className="size-5" /></span>
                  <h3 className="text-xl font-black tracking-tight">{title}</h3>
                  <span className="label ml-auto text-violet-300/40">{String(items.length).padStart(2, "0")}</span>
                </div>
                <ul className="mt-5 space-y-2.5">
                  {items.map((t) => (
                    <li key={t} className="flex gap-3 text-[0.95rem] leading-snug text-violet-100/80">
                      <svg viewBox="0 0 16 16" className="mt-0.5 size-4 shrink-0 text-violet-400" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      {t}
                    </li>
                  ))}
                </ul>
              </Panel>
            </Reveal>
          ))}
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {SOON.map(({ icon: I, title, body }) => (
            <Reveal key={title}>
              <div className="flex items-center gap-4 rounded-[var(--radius-card)] border border-dashed border-violet-400/25 p-6">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/5 text-violet-300"><I className="size-5" /></span>
                <div>
                  <p className="font-black">{title} <span className="ml-2 rounded-full bg-[rgba(255,138,61,0.16)] px-2 py-0.5 text-[0.65rem] font-black uppercase tracking-wider text-[#ffc29a]">Coming soon</span></p>
                  <p className="mt-0.5 text-sm text-violet-200/60">{body}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
