// Same problem for everyone all day, rotating through the ones this learner hasn't solved.
export const problemOfTheDay = (problems, date = new Date()) => {
  const open = problems.filter((problem) => problem.userStatus !== "passed");
  if (!open.length) return null;
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  return open[day % open.length];
};
