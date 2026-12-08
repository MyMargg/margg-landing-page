// Sample learner for the landing page: what the student web app's APIs return for a student a few weeks in.
// Every vendored component reads this through the service shims below, exactly as it reads the real API.
const DAY = 86400000;
const ddmmyyyy = (d) => `${String(d.getDate()).padStart(2, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${d.getFullYear()}`;
const LEVELS = [2, 3, 1, 0, 2, 4, 3, 1, 2, 3, 0, 1, 3, 4, 2, 2, 3, 1, 0, 2, 3, 4, 3, 2, 1, 3, 3, 4, 2, 3];

export const calendar = () => {
  const today = new Date();
  const days = LEVELS.map((level, i) => {
    const d = new Date(today.getTime() - (LEVELS.length - 1 - i) * DAY);
    const activities = [0, 1, 2, 4, 6][level];
    return { date: ddmmyyyy(d), level, activities, xp: activities * 15, isToday: i === LEVELS.length - 1, day: d.toLocaleDateString("en-US", { weekday: "short" }) };
  });
  return { days, currentStreak: 12, longestStreak: 21 };
};

export const achievements = {
  currentLevel: { levelName: "Silver", tierLevel: "II", tier: "SILVER", totalXp: 4455 },
  progressToNextLevel: { progressPercentage: 78, xpNeededForNext: 145, nextLevel: { levelName: "Gold", tierLevel: "I", tier: "GOLD" } },
};

export const leaderboard = [
  { rankOfUser: 1, name: "Meera S.", totalXP: 4820, gender: "female" },
  { rankOfUser: 2, name: "Arjun R.", totalXP: 4610, gender: "male" },
  { rankOfUser: 3, name: "Ananya", totalXP: 4455, gender: "female", currentUser: true },
  { rankOfUser: 4, name: "Kavya N.", totalXP: 4410, gender: "female" },
  { rankOfUser: 5, name: "Rahul P.", totalXP: 4200, gender: "male" },
];

export const problems = [
  { id: 1, title: "Two Sum", difficulty: "easy", time: 15, userStatus: "passed", latestSubmissionAt: new Date().toISOString() },
  { id: 2, title: "Valid Parentheses", difficulty: "easy", time: 15, userStatus: "unattempted" },
  { id: 3, title: "Merge Intervals", difficulty: "medium", time: 25, userStatus: "unattempted" },
  { id: 4, title: "LRU Cache", difficulty: "medium", time: 30, userStatus: "passed" },
];

export const quizzes = [{ quizId: 7, title: "Middleware", questionCount: 10, timeLimit: 10, isCompleted: false }];
export const quizHistory = [{ completedAt: new Date(Date.now() - 2 * DAY).toISOString() }, { completedAt: new Date(Date.now() - 5 * DAY).toISOString() }, { completedAt: new Date(Date.now() - 8 * DAY).toISOString() }];
export const ok = (data) => Promise.resolve({ success: true, data });
