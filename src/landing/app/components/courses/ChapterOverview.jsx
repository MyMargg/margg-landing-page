import React from "react";
import { motion } from "motion/react";

import { CountUp } from "../ui/motion";

const TYPE_LABEL = { video: "Video", document: "Reading", quiz: "Quiz", project: "Project" };

// Overview tab on the chapter page: where you are, what this chapter is, and your progress in it.
const ChapterOverview = ({ title, courseTitle, sectionTitle, contentType, description, completionPercent = 0, isCompleted }) => {
  const percent = isCompleted ? 100 : Math.round(Number(completionPercent) || 0);
  return (
    <motion.div className="flex flex-col gap-4 py-2" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
        <span className="rounded-full bg-primary-shade50 px-3 py-1 text-primary-shade600">{TYPE_LABEL[contentType] ?? "Chapter"}</span>
        {isCompleted && <span className="rounded-full bg-[#e9f7ef] px-3 py-1 text-[#10684f]">✓ Completed</span>}
      </div>
      <div>
        <p className="text-xs font-semibold text-content-secondary">
          {[courseTitle, sectionTitle].filter(Boolean).join(" · ")}
        </p>
        <h3 className="mt-1 text-xl font-black text-content">{title}</h3>
      </div>
      <div className="rounded-2xl border border-hairline bg-white p-4">
        <div className="mb-2 flex justify-between text-sm font-bold">
          <span className="text-content-secondary">Your progress</span>
          <span className="text-content"><CountUp value={percent} suffix="%" /></span>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-primary-shade50">
          <div className="margg-progress-fill h-full rounded-full" style={{ width: `${percent}%`, background: "linear-gradient(90deg,#b095e3,#5013c0)" }} />
        </div>
      </div>
      <div>
        <p className="mb-1 text-sm font-black text-content">About this chapter</p>
        <p className="whitespace-pre-line text-sm leading-relaxed text-content-secondary">
          {description || "This chapter builds on the previous one. Use Notes to capture key moments and Comments to discuss with classmates."}
        </p>
      </div>
    </motion.div>
  );
};

export default ChapterOverview;
