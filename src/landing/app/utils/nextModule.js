// When the next weekly module opens. Its date can pass before the tutor releases it: then there's no date to promise.
export const nextModuleText = ({ nextModuleUnlocksAt, nextModuleWeek }, now = new Date()) => {
  if (!nextModuleUnlocksAt) return "New lessons unlock soon";
  const date = new Date(nextModuleUnlocksAt);
  if (date <= now) return `Module ${nextModuleWeek} opens once your tutor releases it`;
  return `Module ${nextModuleWeek} unlocks ${date.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}`;
};
