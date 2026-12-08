// The app's modal actions; on the landing page they open nothing.
const noop = (type) => (payload) => ({ type: `landing/app/${type}`, payload });
export const openStreaksOn = noop("openStreaksOn");
export const setMyAchievementsModal = noop("setMyAchievementsModal");
export const setQuizStartModal = noop("setQuizStartModal");
