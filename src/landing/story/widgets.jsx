// The coding stop. The app's problem page runs the Monaco editor from a CDN, which the landing page's CSP and
// performance budget exclude, so this one moment is drawn with the app's tokens instead (sample code, decorative).
import { Check, Play } from "../icons";
import "./widgets.css";

const W = ({ on, className = "", children }) => <div className={`w ${on ? "w-on" : ""} ${className}`}>{children}</div>;
const d = (ms) => ({ "--d": `${ms}ms` });

const CODE = [
  ["def two_sum(nums, target):", "#d3c4ef", 0],
  ["    seen = {}", "#fff", 500],
  ["    for i, n in enumerate(nums):", "#fff", 1000],
  ["        if target - n in seen:", "#fff", 1500],
  ["            return [seen[target - n], i]", "#93d5b4", 2000],
  ["        seen[n] = i", "#fff", 2500],
];
export function CodeW({ on }) {
  return (
    <W on={on} className="flex flex-col gap-4 p-6">
      <div className="a-rise overflow-hidden rounded-[1.25rem] bg-[#140827] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)] ring-1 ring-white/10" style={d(0)}>
        <div className="flex items-center gap-1 border-b border-white/10 px-3 py-2 text-[0.7rem] font-bold">
          {["JavaScript", "Python", "C", "C++", "Java"].map((l) => (
            <span key={l} className={`rounded-lg px-2.5 py-1 ${l === "Python" ? "bg-violet-600 text-white" : "text-violet-300/60"}`}>{l}</span>
          ))}
          <span className="ml-auto flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1 text-white"><Play className="size-3" /> Run</span>
        </div>
        <div className="flex gap-4 p-4 font-mono text-[0.78rem] leading-6">
          <div className="select-none text-right text-violet-300/30">{CODE.map((_, i) => <div key={i}>{i + 1}</div>)}</div>
          <div className="min-w-0">
            {CODE.map(([t, c, delay]) => <div key={t} className="code-line" style={{ color: c, "--d": `${delay}ms`, "--w": `${t.length}ch` }}>{t}</div>)}
            <span className="caret inline-block h-4 w-[2px] translate-y-0.5 bg-violet-300" />
          </div>
        </div>
      </div>
      <div className="w-card a-rise p-4" style={d(3000)}>
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-2 font-black"><span className="grid size-6 place-items-center rounded-full bg-success text-white"><Check className="size-3.5" /></span>Accepted</p>
          <p className="text-xs font-bold text-ink-soft">48 ms · 12/12 tests</p>
        </div>
        <div className="mt-3 grid grid-cols-6 gap-1.5">
          {Array.from({ length: 12 }, (_, i) => <span key={i} className="a-pop h-2 rounded-full bg-success" style={d(3100 + i * 70)} />)}
        </div>
      </div>
    </W>
  );
}
