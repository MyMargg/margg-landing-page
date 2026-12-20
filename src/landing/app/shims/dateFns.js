// The one date-fns call community/ui.jsx makes (the landing page doesn't ship date-fns): "5 minutes", "3 hours", "2 days".
const UNITS = [["year", 31536e6], ["month", 2592e6], ["day", 864e5], ["hour", 36e5], ["minute", 6e4], ["second", 1e3]];
export const formatDistanceToNowStrict = (date) => {
  const ms = Math.abs(Date.now() - new Date(date).getTime());
  const [unit, size] = UNITS.find(([, s]) => ms >= s) ?? UNITS.at(-1);
  const n = Math.max(1, Math.round(ms / size));
  return `${n} ${unit}${n === 1 ? "" : "s"}`;
};
