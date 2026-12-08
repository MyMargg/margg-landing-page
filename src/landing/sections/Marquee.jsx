// A slow ticker of what's inside, between the hero and the walkthrough. The second copy loops it seamlessly.
const ITEMS = [
  "Career roadmaps", "Weekly modules", "Secure video lessons", "Chapter discussions", "Notes", "Flashcards", "Quizzes",
  "Coding in 5 languages", "AI mock interviews", "Daily streaks", "XP and levels", "Badges", "Leaderboards",
  "Certificates", "Focus timer", "Today’s plan",
];

export default function Marquee() {
  return (
    <div className="marquee overflow-hidden border-y border-white/5 py-6">
      <ul className="marquee-track" aria-label="What’s inside MARGG">
        {[0, 1].flatMap((copy) =>
          ITEMS.map((t) => (
            <li key={`${copy}-${t}`} aria-hidden={copy ? "true" : undefined}
              className="flex items-center gap-6 pr-6 text-[clamp(1.1rem,2vw,1.6rem)] font-black tracking-tight text-violet-100/35">
              {t}<span className="text-violet-500" aria-hidden="true">✦</span>
            </li>
          )),
        )}
      </ul>
    </div>
  );
}
