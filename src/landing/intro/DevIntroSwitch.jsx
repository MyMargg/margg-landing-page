// Development only: a switch to play the intro on every reload, and a button to replay it now.
// Production builds never render this (import.meta.env.DEV is false there).
import { useSyncExternalStore } from "react";

const KEY = "margg-intro-always";
const read = () => { try { return localStorage.getItem(KEY) === "1"; } catch { return false; } };
const listeners = new Set();
const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };

export default function DevIntroSwitch() {
  const on = useSyncExternalStore(subscribe, read, () => false);
  const toggle = () => {
    try { on ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, "1"); } catch { /* storage unavailable */ }
    listeners.forEach((fn) => fn());
  };
  const replay = () => {
    try { sessionStorage.removeItem("margg-intro"); } catch { /* storage unavailable */ }
    window.location.reload();
  };
  return (
    <aside aria-label="Developer tools" className="fixed bottom-4 left-4 z-[90] flex items-center gap-2 rounded-full border border-white/15 bg-[rgba(12,4,26,0.9)] py-1.5 pl-3 pr-1.5 text-xs font-bold text-violet-100 shadow-lg backdrop-blur">
      <span className="hidden text-violet-300 sm:inline">DEV</span>
      <button type="button" role="switch" aria-checked={on} onClick={toggle} className="flex items-center gap-2">
        <span className={`relative h-5 w-9 rounded-full transition-colors ${on ? "bg-violet-600" : "bg-white/20"}`}>
          <span className={`absolute top-0.5 size-4 rounded-full bg-white transition-transform ${on ? "translate-x-4.5" : "translate-x-0.5"}`} />
        </span>
        <span className="hidden sm:inline">Intro on every reload</span>
        <span className="sr-only sm:hidden">Intro on every reload</span>
      </button>
      <button type="button" onClick={replay} className="rounded-full bg-white/10 px-3 py-1 hover:bg-white/20">Replay<span className="hidden sm:inline"> now</span></button>
    </aside>
  );
}
