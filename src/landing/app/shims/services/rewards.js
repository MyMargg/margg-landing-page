import { achievements, calendar, ok } from "../sample";
export const getStreakCalendar = () => ok(calendar());
export const getUserAchievements = () => ok(achievements);
export const getWeeklyStreakSummary = () => ok({ currentStreak: 12 });
