const noop = (type) => (payload) => ({ type: `landing/quiz/${type}`, payload });
export const setChapterProgressId = noop("setChapterProgressId");
export const setQuizMeta = noop("setQuizMeta");
export const setQuizUserCourseId = noop("setQuizUserCourseId");
