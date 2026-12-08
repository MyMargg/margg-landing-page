export const getChapterContentType = (chapter = {}) =>
  chapter?.contentType || chapter?.type || "";

export const isQuizChapter = (chapter = {}) =>
  getChapterContentType(chapter) === "quiz";

export const isProjectChapter = (chapter = {}) =>
  getChapterContentType(chapter) === "project";

export const isChapterCompleted = (chapter = {}) =>
  chapter?.isCompleted === true ||
  chapter?.isCompleted === 1 ||
  chapter?.completionPercent === 100 ||
  chapter?.status === "completed";

export const isChapterUnlocked = (chapter = {}) =>
  chapter?.isUnlocked === true ||
  chapter?.isUnlocked === 1 ||
  chapter?.status === "unlocked" ||
  chapter?.status === "ongoing" ||
  isChapterCompleted(chapter);

export const isChapterOpenable = (chapter = {}) =>
  Boolean(chapter?.chapterId) && isChapterUnlocked(chapter);

export const getRenderableLessonChapters = (chapters = []) =>
  chapters.filter((chapter) => !isQuizChapter(chapter) && !isProjectChapter(chapter));

export const getChapterKey = (chapter = {}) =>
  chapter?.userChapterProgressId || chapter?.chapterProgressId || chapter?.chapterId;

export const findChapterContext = (modules = [], predicate) => {
  for (let moduleIndex = 0; moduleIndex < modules.length; moduleIndex += 1) {
    const module = modules[moduleIndex];
    for (
      let sectionIndex = 0;
      sectionIndex < (module.sections || []).length;
      sectionIndex += 1
    ) {
      const section = module.sections[sectionIndex];
      for (
        let chapterIndex = 0;
        chapterIndex < (section.chapters || []).length;
        chapterIndex += 1
      ) {
        const chapter = section.chapters[chapterIndex];
        if (predicate(chapter, section, module)) {
          return { module, moduleIndex, section, sectionIndex, chapter, chapterIndex };
        }
      }
    }
  }
  return null;
};

export const findChapterByProgressId = (modules = [], chapterProgressId) => {
  if (!chapterProgressId) return null;
  return findChapterContext(
    modules,
    (chapter) => String(getChapterKey(chapter)) === String(chapterProgressId),
  );
};

export const findChapterByChapterId = (modules = [], chapterId) => {
  if (!chapterId) return null;
  return findChapterContext(
    modules,
    (chapter) => String(chapter.chapterId) === String(chapterId),
  );
};

export const findInitialChapter = ({
  modules = [],
  initialChapterProgressId,
  currentChapterId,
} = {}) => {
  const routeChapter = findChapterByProgressId(modules, initialChapterProgressId);
  if (routeChapter && isChapterOpenable(routeChapter.chapter)) return routeChapter;

  const currentChapter = findChapterByChapterId(modules, currentChapterId);
  if (currentChapter && isChapterOpenable(currentChapter.chapter)) {
    return currentChapter;
  }

  const firstUnfinished = findChapterContext(
    modules,
    (chapter) => isChapterOpenable(chapter) && !isChapterCompleted(chapter),
  );
  if (firstUnfinished) return firstUnfinished;

  return findChapterContext(modules, isChapterOpenable);
};

export const getOrderedModules = (modules = []) =>
  [...modules].sort((left, right) => {
    const leftWeek = Number(left.moduleWeek);
    const rightWeek = Number(right.moduleWeek);
    if (Number.isFinite(leftWeek) && Number.isFinite(rightWeek)) {
      return leftWeek - rightWeek;
    }
    return 0;
  });

export const findNextOpenableChapter = (modules = [], currentChapterId) => {
  const orderedChapters = getOrderedModules(modules).flatMap((module) =>
    (module.sections || []).flatMap((section) =>
      (section.chapters || []).map((chapter) => ({ module, section, chapter })),
    ),
  );
  const currentIndex = orderedChapters.findIndex(
    ({ chapter }) => String(chapter.chapterId) === String(currentChapterId),
  );
  if (currentIndex < 0) return null;

  return (
    orderedChapters
      .slice(currentIndex + 1)
      .find(({ chapter }) => isChapterOpenable(chapter)) || null
  );
};
