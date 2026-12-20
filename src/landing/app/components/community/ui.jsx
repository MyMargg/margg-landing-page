// Shared community pieces: post-type styles, sheets, the safe Markdown renderer, reactions, safety and report dialogs.
import React, { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { formatDistanceToNowStrict } from "../../shims/dateFns";
import {
  PiChatCircleDotsDuotone, PiCheckBold, PiCopyDuotone, PiFlagDuotone, PiHandsClappingDuotone, PiHeartDuotone, PiLightbulbDuotone,
  PiLockKeyDuotone, PiPhoneCallDuotone, PiQuestionDuotone, PiShieldCheckDuotone, PiThumbsUpDuotone, PiTrophyDuotone, PiBookOpenTextDuotone, PiXBold,
} from "react-icons/pi";
import { initialsOf } from "../ui/UserAvatar";
import { PrimaryButton } from "../common/Button";
import * as api from "../../shims/services/community";

export const EASE = [0.2, 0.8, 0.2, 1];

// Single-key shortcuts never fire while typing, with a modifier held, or while a dialog is open.
const typing = (el) => Boolean(el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)));
export const shortcutAllowed = (e) => !e.defaultPrevented && !e.metaKey && !e.ctrlKey && !e.altKey && !typing(e.target)
  && !document.querySelector('[aria-modal="true"]');

export const TYPES = {
  question: { label: "Question", verb: "Ask a question", icon: PiQuestionDuotone, chip: "bg-primary-shade50 text-primary-shade700 dark:bg-primary-shade800/60 dark:text-primary-shade100", hint: "Stuck on something? Classmates who've been there can help." },
  discussion: { label: "Discussion", verb: "Start a discussion", icon: PiChatCircleDotsDuotone, chip: "bg-neutral-shade100 text-neutral-shade800 dark:bg-white/10 dark:text-white/85", hint: "Talk through an idea, a doubt or a study plan." },
  win: { label: "Win", verb: "Share a win", icon: PiTrophyDuotone, chip: "bg-alert-shade200/50 text-alert-shade700 dark:bg-alert-shade700/30 dark:text-alert-shade200", hint: "Finished a course? Cracked a bug? Let your class cheer." },
  resource: { label: "Resource", verb: "Share a resource", icon: PiBookOpenTextDuotone, chip: "bg-success-shade200/45 text-success-shade700 dark:bg-success-shade700/25 dark:text-success-shade200", hint: "Notes, a diagram or a link that helped you." },
};

export const REACTIONS = [
  { kind: "helpful", label: "Helpful", icon: PiThumbsUpDuotone },
  { kind: "insightful", label: "Insightful", icon: PiLightbulbDuotone },
  { kind: "congrats", label: "Congrats", icon: PiHandsClappingDuotone },
  { kind: "thanks", label: "Thanks", icon: PiHeartDuotone },
];

export const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
/** By the device's clock: morning 5–12, afternoon 12–17, evening 17–22, and "Up late" through the night. */
export const greeting = (hour = new Date().getHours()) => (hour >= 5 && hour < 12 ? "Good morning" : hour >= 12 && hour < 17 ? "Good afternoon" : hour >= 17 && hour < 22 ? "Good evening" : "Up late");

export const ago = (value) => {
  if (!value) return "";
  const d = new Date(value);
  return Date.now() - d.getTime() < 45000 ? "just now" : `${formatDistanceToNowStrict(d)} ago`;
};

export const TypeChip = ({ type, className = "" }) => {
  const t = TYPES[type];
  if (!t) return null;
  const Icon = t.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-extrabold ${t.chip} ${className}`}>
      <Icon className="size-4" aria-hidden="true" /> {t.label}
    </span>
  );
};

// Initials disc; anonymous authors get a soft mask icon. Colour is stable per name.
const HUES = ["#5013c0", "#0b7a5c", "#b4520b", "#1f5fbf", "#a1157a", "#6b3fd0", "#0e7490"];
export const Avatar = ({ author, size = "size-10" }) => {
  if (author?.anonymous) {
    return <span className={`${size} grid shrink-0 place-items-center rounded-full bg-primary-shade100 text-primary-shade600 dark:bg-primary-shade800 dark:text-primary-shade100`} aria-hidden="true"><PiQuestionDuotone className="size-1/2" /></span>;
  }
  const name = author?.name ?? "";
  const hue = HUES[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % HUES.length];
  return (
    <span className={`${size} grid shrink-0 place-items-center rounded-full text-sm font-black text-white`} style={{ background: `linear-gradient(135deg, ${hue}, ${hue}cc)` }} aria-hidden="true">
      {initialsOf(name) ?? "•"}
    </span>
  );
};

// ── Sheet: bottom sheet on phones, centred dialog elsewhere. Esc/backdrop close; focus trapped. ──────────────────
export const Sheet = ({ open, onClose, title, children, wide = false, labelledBy }) => {
  const reduce = useReducedMotion();
  const panel = useRef(null);
  const body = useRef(null);
  const titleId = useId();
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; });
  useEffect(() => {
    if (!open) return undefined;
    const opener = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // First field or choice in the body; the header's close button only if there is nothing else.
    setTimeout(() => (body.current?.querySelector("[data-autofocus], input:not([type=hidden]), textarea, select, button:not([tabindex='-1']), a[href]") ?? panel.current?.querySelector("button"))?.focus(), 50);
    const onKey = (e) => {
      if (e.key === "Escape") { closeRef.current?.(); return; }
      if (e.key !== "Tab") return;
      const items = [...(panel.current?.querySelectorAll("button:not([disabled]), input:not([type=hidden]), textarea, select, a[href]") ?? [])].filter((el) => el.tabIndex !== -1);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = overflow; opener?.focus?.(); };
  }, [open]);
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[100] flex items-end justify-center bg-primary-shade950/55 backdrop-blur-sm sm:items-center sm:p-4"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
          <motion.div ref={panel} role="dialog" aria-modal="true" aria-labelledby={labelledBy ?? titleId}
            className={`flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[28px] border border-hairline bg-canvas text-content shadow-[0_30px_70px_-20px_rgba(48,11,115,0.55)] sm:rounded-[28px] ${wide ? "sm:max-w-2xl" : "sm:max-w-md"}`}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 48 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? { opacity: 0 } : { opacity: 0, y: 32 }} transition={{ duration: 0.32, ease: EASE }}>
            {title && (
              <div className="flex items-center justify-between gap-3 border-b border-hairline px-5 py-4 sm:px-6">
                <h2 id={titleId} className="text-lg font-black text-content">{title}</h2>
                <button type="button" onClick={onClose} className="grid size-11 place-items-center rounded-full text-content-secondary hover:bg-primary-shade50 dark:hover:bg-white/10" aria-label="Close"><PiXBold className="size-5" /></button>
              </div>
            )}
            <div ref={body} className="overflow-y-auto">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
};

// ── Markdown → React elements (no HTML injection). Fences, headings, lists, quotes, inline code/bold/italic/links. ─
const SAFE_URL = /^https?:\/\/[^\s<>"']+$/i;
function inline(text, keyBase) {
  const out = [];
  const re = /(`[^`\n]+`)|(\*\*[^*\n]+\*\*)|(\*[^*\n]+\*|_[^_\n]+_)|(\[[^\]\n]+\]\((https?:\/\/[^)\s]+)\))|(https?:\/\/[^\s<>()]+[^\s<>().,!?;:'"])/g;
  let last = 0;
  let m;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const k = `${keyBase}-${i++}`;
    if (m[1]) out.push(<code key={k} className="rounded-md bg-primary-shade50 px-1.5 py-0.5 font-mono text-[0.88em] text-primary-shade800 dark:bg-white/10 dark:text-primary-shade100">{m[1].slice(1, -1)}</code>);
    else if (m[2]) out.push(<strong key={k} className="font-black">{m[2].slice(2, -2)}</strong>);
    else if (m[3]) out.push(<em key={k}>{m[3].slice(1, -1)}</em>);
    else if (m[4] && SAFE_URL.test(m[5])) out.push(<a key={k} href={m[5]} target="_blank" rel="noopener noreferrer nofollow ugc" className="font-bold text-primary-shade600 underline underline-offset-2 dark:text-primary-shade200">{m[4].slice(1, m[4].indexOf("]"))}</a>);
    else if (m[6] && SAFE_URL.test(m[6])) out.push(<a key={k} href={m[6]} target="_blank" rel="noopener noreferrer nofollow ugc" className="break-all font-bold text-primary-shade600 underline underline-offset-2 dark:text-primary-shade200">{m[6]}</a>);
    else out.push(m[0]);
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

const CodeBlock = ({ code, lang }) => {
  const [copied, setCopied] = useState(false);
  return (
    <div className="group relative my-3 overflow-hidden rounded-2xl border border-editor-border bg-editor-bg">
      <div className="flex items-center justify-between border-b border-editor-border px-4 py-1.5 text-xs font-bold text-editor-text/70">
        <span>{lang || "code"}</span>
        <button type="button" className="inline-flex min-h-8 items-center gap-1 rounded-lg px-2 hover:bg-white/10"
          onClick={() => navigator.clipboard?.writeText(code).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); })}>
          {copied ? <PiCheckBold /> : <PiCopyDuotone />} {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 text-[0.85rem] leading-relaxed text-editor-text"><code>{code}</code></pre>
    </div>
  );
};

export const Markdown = ({ text = "", className = "" }) => {
  const lines = String(text).replace(/\r\n/g, "\n").split("\n");
  const blocks = [];
  for (let i = 0; i < lines.length;) {
    const line = lines[i];
    const fence = line.match(/^```\s*([\w+#-]*)\s*$/);
    if (fence) {
      const body = [];
      i += 1;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) body.push(lines[i++]);
      i += 1;
      blocks.push(<CodeBlock key={blocks.length} code={body.join("\n")} lang={fence[1]} />);
      continue;
    }
    const h = line.match(/^(#{1,3})\s+(.+)/);
    if (h) { blocks.push(<p key={blocks.length} className={`mt-3 font-black text-content ${h[1].length === 1 ? "text-xl" : "text-lg"}`}>{inline(h[2], blocks.length)}</p>); i += 1; continue; }
    if (/^\s*([-*]|\d+[.)])\s+/.test(line)) {
      const ordered = /^\s*\d/.test(line);
      const items = [];
      while (i < lines.length && /^\s*([-*]|\d+[.)])\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*([-*]|\d+[.)])\s+/, ""));
      const List = ordered ? "ol" : "ul";
      blocks.push(<List key={blocks.length} className={`my-2 space-y-1 pl-6 ${ordered ? "list-decimal" : "list-disc"}`}>{items.map((it, n) => <li key={n}>{inline(it, `${blocks.length}-${n}`)}</li>)}</List>);
      continue;
    }
    if (/^>\s?/.test(line)) {
      const q = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) q.push(lines[i++].replace(/^>\s?/, ""));
      blocks.push(<blockquote key={blocks.length} className="my-2 border-l-4 border-primary-shade300 pl-4 text-content-secondary">{inline(q.join(" "), blocks.length)}</blockquote>);
      continue;
    }
    if (!line.trim()) { i += 1; continue; }
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^```|^#{1,3}\s|^\s*([-*]|\d+[.)])\s|^>/.test(lines[i])) para.push(lines[i++]);
    blocks.push(<p key={blocks.length} className="my-2 whitespace-pre-line">{inline(para.join("\n"), blocks.length)}</p>);
  }
  return <div className={`break-words text-[0.98rem] font-semibold leading-relaxed text-content ${className}`}>{blocks}</div>;
};

// ── Reactions bar (optimistic) ────────────────────────────────────────────────────────────────────────────────
// own: the author's view of their own post or reply. They see what classmates gave them but can't react to themselves.
export const Reactions = ({ targetKind, targetId, counts, mine = [], compact = false, own = false, onChange }) => {
  const [state, setState] = useState({ counts: counts ?? {}, mine });
  const [pop, setPop] = useState("");
  const [said, setSaid] = useState("");
  const reduce = useReducedMotion();
  useEffect(() => { setState({ counts: counts ?? {}, mine }); }, [counts, mine]);
  const stateRef = useRef(state);
  useEffect(() => { stateRef.current = state; });
  const toggle = async (kind) => {
    const prev = stateRef.current;
    const on = !prev.mine.includes(kind);
    const label = REACTIONS.find((r) => r.kind === kind)?.label;
    setState({ counts: { ...prev.counts, [kind]: (prev.counts[kind] ?? 0) + (on ? 1 : -1) }, mine: on ? [...prev.mine, kind] : prev.mine.filter((k) => k !== kind) });
    setSaid(on ? `${label} added` : `${label} removed`);
    if (on) { setPop(kind); setTimeout(() => setPop(""), 700); }
    const res = await api.react(targetKind, targetId, kind, on);
    if (res.success) { setState({ counts: res.data.reactions, mine: res.data.myReactions }); onChange?.(res.data); } else { setState(prev); setSaid("Couldn't save that reaction"); }
  };
  const total = Object.values(state.counts).reduce((a, b) => a + (b > 0 ? b : 0), 0);
  const shown = REACTIONS.filter(({ kind }) => (state.counts[kind] ?? 0) > 0);
  return (
    <>
    {compact && total > 0 && (
      // Phones: one summary (icons + total); open the post to react.
      <span role="img" aria-label={`${total} ${total === 1 ? "reaction" : "reactions"}`}
        className={`inline-flex min-h-9 items-center gap-1 rounded-full px-2.5 text-sm font-extrabold sm:hidden ${shown.some(({ kind }) => state.mine.includes(kind)) ? "bg-primary-shade600 text-white" : "bg-primary-shade50 text-primary-shade700 dark:bg-white/10 dark:text-primary-shade100"}`}>
        {shown.slice(0, 3).map(({ kind, icon: Icon }) => <Icon key={kind} className="size-4" aria-hidden="true" />)}
        <span className="ml-0.5 tabular-nums">{total}</span>
      </span>
    )}
    <div className={`flex-wrap gap-2 ${compact ? "hidden justify-end gap-1.5 sm:flex" : "flex"}`} role="group" aria-label="Reactions">
      <span className="sr-only" aria-live="polite">{said}</span>
      {REACTIONS.map(({ kind, label, icon: Icon }) => {
        const active = state.mine.includes(kind);
        const n = state.counts[kind] ?? 0;
        if ((compact || own) && !n && !active) return null;
        if (own) return (
          <span key={kind} role="img" aria-label={`${label}, ${n}`} className={`inline-flex items-center gap-1.5 rounded-full bg-primary-shade50 text-sm ${compact ? "min-h-9 px-2.5" : "min-h-10 px-3"} font-extrabold text-primary-shade700 dark:bg-white/10 dark:text-primary-shade100`}>
            <Icon className="size-[1.15rem]" aria-hidden="true" />
            {!compact && <span className="hidden sm:inline">{label}</span>}
            <span className="tabular-nums">{n}</span>
          </span>
        );
        return (
          <motion.button key={kind} type="button" onClick={() => toggle(kind)} aria-pressed={active} aria-label={`${label}${n ? `, ${n}` : ""}`}
            title={label}
            whileTap={reduce ? undefined : { scale: 0.9 }}
            animate={pop === kind && !reduce ? { scale: [1, 1.22, 1] } : { scale: 1 }} transition={{ duration: 0.4, ease: EASE }}
            className={`relative inline-flex items-center gap-1.5 rounded-full border text-sm font-extrabold transition-colors ${compact ? "min-h-9 px-2.5" : "min-h-10 px-3"} ${active
              ? "border-primary-shade500 bg-primary-shade600 text-white shadow-[0_8px_18px_-10px_rgba(80,19,192,0.9)]"
              : "border-hairline bg-surface text-content-secondary hover:border-primary-shade300 hover:text-primary-shade700 dark:hover:text-primary-shade100"}`}>
            <Icon className="size-[1.15rem]" aria-hidden="true" />
            {!compact && <span className="hidden sm:inline">{label}</span>}
            {n > 0 && <span className="tabular-nums">{n}</span>}
            <AnimatePresence>
              {pop === kind && !reduce && (
                <motion.span key="plus" aria-hidden="true" initial={{ opacity: 1, y: 0 }} animate={{ opacity: 0, y: -22 }} exit={{ opacity: 0 }} transition={{ duration: 0.7, ease: EASE }}
                  className="pointer-events-none absolute -top-1 left-1/2 -translate-x-1/2 text-xs font-black text-primary-shade600 dark:text-primary-shade200">+1</motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        );
      })}
    </div>
    </>
  );
};

// ── "Your post wasn't shared" ─────────────────────────────────────────────────────────────────────────────────
export const RejectedSheet = ({ rejection, onClose }) => {
  const care = rejection?.reason === "care";
  const locked = rejection?.locked;
  const close = () => {
    onClose();
    // A paused account is signed out on its next request; this triggers it right away with the explanation.
    if (locked) api.getMe();
  };
  return (
    <Sheet open={Boolean(rejection)} onClose={close}>
      <div className="p-6 text-center sm:p-8" role="alert">
        <span className={`mx-auto mb-4 grid size-16 place-items-center rounded-full ${care ? "bg-primary-shade100 text-primary-shade600" : locked ? "bg-error-shade200/50 text-error-shade700" : "bg-alert-shade200/50 text-alert-shade700"}`} aria-hidden="true">
          {care ? <PiHeartDuotone className="size-8" /> : locked ? <PiLockKeyDuotone className="size-8" /> : <PiShieldCheckDuotone className="size-8" />}
        </span>
        <h2 className="text-2xl font-black text-content">{care ? "You're not alone" : locked ? "Your account is paused" : "Let's keep it safe"}</h2>
        <p className="mt-3 text-base font-semibold text-content-secondary">{rejection?.message}</p>
        {care && (
          <a href="tel:14416" className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-2xl bg-primary-shade600 px-5 font-black text-white">
            <PiPhoneCallDuotone className="size-5" aria-hidden="true" /> Call Tele-MANAS 14416 (free, 24×7)
          </a>
        )}
        <PrimaryButton buttonText={locked ? "OK" : care ? "Close" : "Edit my post"} onClick={close} className="mt-6 w-full" />
      </div>
    </Sheet>
  );
};

// A failed write → what to show. 422 is the safety check; everything else is an ordinary message.
export const rejectionOf = (res) => {
  const err = typeof res?.error === "object" ? res.error : null;
  if (res?.status === 422 && err?.code === "COMMUNITY_CONTENT_REJECTED") return { message: err.notifyUser, reason: err.reason, locked: Boolean(err.locked) };
  return null;
};
export const messageOf = (res, fallback = "Something went wrong. Please try again.") =>
  (typeof res?.error === "object" ? res.error.notifyUser : typeof res?.error === "string" ? res.error : null) || fallback;

// ── Report ──────────────────────────────────────────────────────────────────────────────────────────────────
const REASONS = [
  ["harassment", "Bullying or harassment"], ["inappropriate", "Inappropriate or offensive"], ["spam", "Spam, ads or cheating"],
  ["personal_info", "Shares someone's personal details"], ["self_harm", "Someone may be at risk"], ["other", "Something else"],
];
export const ReportSheet = ({ target, onClose, onDone }) => {
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { if (target) { setReason(""); setNote(""); setError(""); } }, [target]);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError("");
    const res = target.kind === "comment" ? await target.submit(reason, note) : await api.report(target.kind, target.id, reason, note || undefined);
    setBusy(false);
    if (res.success) onDone?.(); else setError(messageOf(res));
  };
  return (
    <Sheet open={Boolean(target)} onClose={onClose} title="Report">
      <form onSubmit={submit} className="p-5 sm:p-6">
        <p className="text-sm font-semibold text-content-secondary">Reports are private. Your institute's moderators review them, and our safety check looks at it right away.</p>
        <fieldset className="mt-4 grid gap-2">
          <legend className="sr-only">Why are you reporting this?</legend>
          {REASONS.map(([value, label]) => (
            <label key={value} className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border px-4 font-bold transition-colors ${reason === value ? "border-primary-shade500 bg-primary-shade50 text-primary-shade800 dark:bg-primary-shade800/40 dark:text-white" : "border-hairline text-content"}`}>
              <input type="radio" name="reason" value={value} checked={reason === value} onChange={() => setReason(value)} className="accent-primary-shade600" /> {label}
            </label>
          ))}
        </fieldset>
        <label className="mt-4 block text-sm font-bold text-content-secondary">Anything else? (optional)
          <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} rows={2} className="ph-no-capture mt-1.5 w-full rounded-2xl border border-hairline bg-surface p-3 text-content outline-none focus:border-primary-shade500" />
        </label>
        {error && <p role="alert" className="mt-3 text-sm font-bold text-error-shade500">{error}</p>}
        <PrimaryButton type="submit" buttonText="Send report" loading={busy} disabled={!reason} className="mt-5 w-full" />
      </form>
    </Sheet>
  );
};

export const FlagButton = ({ onClick, label = "Report" }) => (
  <button type="button" onClick={onClick} className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-sm font-bold text-content-secondary hover:bg-error-shade200/40 hover:text-error-shade700 dark:hover:bg-white/10">
    <PiFlagDuotone className="size-4" aria-hidden="true" /> {label}
  </button>
);
