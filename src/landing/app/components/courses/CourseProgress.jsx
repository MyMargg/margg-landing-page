import React, { memo, useMemo } from "react";
import {
  getChapterContentType,
  isChapterCompleted,
} from "../../utils/courseScreeningRules";

// Helper function to calculate progress cells
const getProgressCells = (total, completed) => {
  const cells = [];
  const completedModules = Math.floor(completed);
  const partialModule = completed - completedModules;

  for (let i = 0; i < total; i++) {
    if (i < completedModules) {
      cells.push({ type: "completed", fillPercentage: 100 });
    } else if (i === completedModules && partialModule > 0) {
      cells.push({ type: "partial", fillPercentage: partialModule * 100 });
    } else {
      cells.push({ type: "empty", fillPercentage: 0 });
    }
  }

  return cells;
};

const CourseProgress = ({ moduleData, courseSummary }) => {
  const { moduleTotal, moduleCompleted, cardData } = useMemo(() => {
    if (!moduleData || !Array.isArray(moduleData) || moduleData.length === 0) {
      return { moduleTotal: 0, moduleCompleted: 0, cardData: [] };
    }

    const total = moduleData.length;
    let completedCount = 0;
    let partialProgress = 0;
    let totalVideos = 0, completedVideos = 0;
    let totalReadings = 0, completedReadings = 0;
    let totalQuizzes = 0, completedQuizzes = 0;

    for (const mod of moduleData) {
      const summary = mod.moduleOverallSummary || {};
      if (summary.isModuleCompleted) {
        completedCount += 1;
      } else if (summary.moduleCompletionPercent > 0) {
        partialProgress = summary.moduleCompletionPercent / 100;
      }

      for (const sec of mod.sections || []) {
        for (const ch of sec.chapters || []) {
          const contentType = getChapterContentType(ch);
          if (contentType === "video") {
            totalVideos++;
            if (isChapterCompleted(ch)) completedVideos++;
          } else if (contentType === "document") {
            totalReadings++;
            if (isChapterCompleted(ch)) completedReadings++;
          } else if (contentType === "quiz") {
            totalQuizzes++;
            if (isChapterCompleted(ch)) completedQuizzes++;
          }
        }
      }
    }

    // The list holds only unlocked modules; whole-course totals come from the summary when available.
    const courseTotal = Number(courseSummary?.totalModules) || 0;
    return {
      moduleTotal: courseTotal || total,
      moduleCompleted: courseTotal ? Math.min(courseTotal, Number(courseSummary.completedModules) + partialProgress) : completedCount + partialProgress,
      cardData: [
        ["Videos", "video", totalVideos, completedVideos],
        ["Readings", "document", totalReadings, completedReadings],
        ["Quizzes", "quiz", totalQuizzes, completedQuizzes],
      ].map(([label, type, total, completed]) => {
        const course = courseSummary?.contentTotals?.[type];
        return course ? { label, total: course.total, completed: course.completed } : { label, total, completed };
      }),
    };
  }, [moduleData, courseSummary]);

  const progressCells = getProgressCells(moduleTotal, moduleCompleted);

  return (
    <div
      className="surface-raised rounded-xl p-3 border border-outline"
      style={{
        boxShadow: "var(--sem-utility-card-shadow)",
      }}
    >
      <div className="text-xl font-black text-content mb-3">My Progress</div>

      {/* Progress Percentage */}
      <div className="flex justify-between items-center mb-4 gap-2">
        <div className="flex flex-col gap-2 w-full justify-center">
          {" "}
          <span className="text-sm text-content-secondary font-semibold">
            {Math.floor(moduleCompleted)}/{moduleTotal} modules completed
          </span>
          {/* Progress Cells Row */}
          <div className="flex gap-1">
            {progressCells.map((cell, index) => (
              <div
                key={index}
                className="relative flex-1 h-1.5 rounded-sm overflow-hidden bg-surface"
              >
                {/* Fill bar */}
                <div
                  className="margg-progress-fill absolute top-0 left-0 h-full transition-all duration-300 ease-in-out"
                  style={{
                    width: `${cell.fillPercentage}%`,
                    background:
                      cell.type === "completed" || cell.type === "partial"
                        ? "linear-gradient(180deg, #D3C4EF 0%, #815FC4 100%)" // Purple color
                        : "transparent",
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        <span
          className="bg-surface rounded-xl text-content-secondary font-semibold text-sm leading-none px-3 py-1 h-8 flex items-center justify-center border border-hairline"
        >
          {moduleTotal > 0 ? ((moduleCompleted / moduleTotal) * 100).toFixed(1) : "0.0"}%
        </span>
      </div>

      {/* Card Data */}
      <div
        className="bg-surface-raised w-full rounded-xl flex justify-between p-2"
        style={{
          boxShadow: "var(--sem-utility-inner-shadow)",
        }}
      >
        {cardData.map((item, index) => (
          <div
            key={index}
            className="flex flex-col py-2 flex-1"
          >
            <span className="text-content font-semibold">{item.label}</span>
            <div className="flex items-end gap-0.5">
              <span className="text-content-secondary font-bold text-lg leading-none">
                {item.completed}
              </span>
              <span className="text-content-muted font-regular text-sm leading-none">
                / {item.total}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default memo(CourseProgress);
