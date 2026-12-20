// One post in a list: author, type, title, a short excerpt, status, answers, reactions. The whole card opens the
// post (one Tab stop, with a clear ring when focused); its reaction buttons are their own Tab stops. `highlight` marks search terms.
import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { PiChatsDuotone, PiCheckCircleFill, PiEyeSlashDuotone, PiImageDuotone, PiBookOpenDuotone, PiPushPinDuotone } from "react-icons/pi";
import { cascade } from "../ui/motion";
import { Avatar, Reactions, TypeChip, ago } from "./ui";

// The excerpt without Markdown noise (code fences, symbols).
const plain = (text) => String(text).replace(/```[\s\S]*?(```|$)/g, " [code] ").replace(/[`*_#>[\]()]/g, "").replace(/\s+/g, " ").trim();

/** Wrap whole-word-ish matches of the search terms in <mark>. */
export function Highlight({ text, terms }) {
  const words = (terms ?? "").split(/\s+/).filter((w) => w.length >= 3).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!words.length) return text;
  const re = new RegExp(`(${words.join("|")})`, "ig");
  return String(text).split(re).map((part, n) => (n % 2
    ? <mark key={n} className="rounded bg-alert-shade200/70 px-0.5 text-inherit dark:bg-alert-shade500/40">{part}</mark>
    : part));
}

const ACCENT = { question: "bg-primary-shade500", discussion: "bg-neutral-shade400", win: "bg-alert-shade500", resource: "bg-success-shade500" };

export default function PostCard({ post, showSpace = true, dense = false, highlight = "" }) {
  const answered = post.type === "question" && post.answered;
  const waiting = post.type === "question" && !post.answered && post.replyCount === 0;
  const replies = `${post.replyCount} ${post.replyCount === 1 ? "reply" : "replies"}`;
  return (
    <motion.article variants={cascade.item}
      className={`surface-card group relative overflow-hidden rounded-3xl border border-hairline transition-[box-shadow,transform,border-color] duration-200 hover:border-primary-shade300 hover:shadow-[0_18px_36px_-22px_rgba(80,19,192,0.6)] has-[a:focus-visible]:border-primary-shade500 has-[a:focus-visible]:shadow-[0_0_0_4px_rgba(129,95,196,0.3)] ${dense ? "p-4" : "p-4 sm:p-5"} active:scale-[0.99] lg:active:scale-100`}>
      <span className={`absolute inset-y-4 left-0 w-1 rounded-r-full ${ACCENT[post.type] ?? ACCENT.discussion}`} aria-hidden="true" />
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <Avatar author={post.author} size="size-9" />
          <p className="min-w-0 text-sm leading-tight">
            <span className="block truncate font-extrabold text-content">{post.author.name}</span>
            <span className="block truncate text-xs font-bold text-content-secondary">
              {showSpace && <>{post.space.name} · </>}<time dateTime={post.createdAt}>{ago(post.createdAt)}</time>
            </span>
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {post.isPinned && <PiPushPinDuotone className="size-5 text-primary-shade500" aria-label="Pinned" />}
          <TypeChip type={post.type} />
        </div>
      </div>
      <h3 className="mt-3 text-base font-black leading-snug text-content sm:text-lg">
        {/* Stretched link: the whole card opens the post; buttons inside stay clickable above it. */}
        <Link to={`/community/post/${post.id}`}
          aria-label={`${post.title}. ${post.type}${answered ? ", answered" : ""}, by ${post.author.name}, ${replies}`}
          className="after:absolute after:inset-0 after:rounded-3xl after:content-[''] focus-visible:outline-none group-hover:text-primary-shade700 dark:group-hover:text-primary-shade100">
          <Highlight text={post.title} terms={highlight} />
        </Link>
      </h3>
      {!dense && <p className="ph-no-capture mt-1.5 line-clamp-2 text-sm font-semibold sm:text-[0.95rem] leading-relaxed text-content-secondary"><Highlight text={plain(post.body)} terms={highlight} /></p>}
      {(answered || waiting || post.status === "hidden" || post.chapter) && (
        <div className="mt-3 flex min-w-0 flex-wrap items-center gap-2">
          {answered && <span className="inline-flex items-center gap-1 rounded-full bg-success-shade200/45 px-2.5 py-1 text-xs font-extrabold text-success-shade700 dark:bg-success-shade700/25 dark:text-success-shade200"><PiCheckCircleFill className="size-4" aria-hidden="true" /> Answered</span>}
          {waiting && <span className="inline-flex items-center gap-1.5 rounded-full bg-alert-shade200/40 px-2.5 py-1 text-xs font-extrabold text-content dark:bg-alert-shade700/25"><span className="size-2 rounded-full bg-alert-shade500 motion-safe:animate-pulse" aria-hidden="true" /> Needs an answer</span>}
          {post.status === "hidden" && <span className="inline-flex items-center gap-1 rounded-full bg-alert-shade200/50 px-2.5 py-1 text-xs font-extrabold text-alert-shade700 dark:bg-alert-shade700/30 dark:text-alert-shade200"><PiEyeSlashDuotone className="size-4" aria-hidden="true" /> Hidden for review</span>}
          {post.chapter && <span className="inline-flex max-w-full items-center gap-1.5 truncate rounded-full bg-primary-shade50 px-2.5 py-1 text-xs font-bold text-primary-shade700 dark:bg-white/10 dark:text-primary-shade100"><PiBookOpenDuotone className="size-4 shrink-0" aria-hidden="true" /> <span className="truncate">{post.chapter.title}</span></span>}
        </div>
      )}
      {/* Counts on the left, reactions on the right: one line on a phone. */}
      <div className="mt-3 flex items-center justify-between gap-3">
        <div className="flex shrink-0 items-center gap-3">
          <span className="inline-flex items-center gap-1 whitespace-nowrap text-sm font-bold text-content-secondary"><PiChatsDuotone className="size-[1.1rem]" aria-hidden="true" /><span className="sr-only">Replies:</span> {post.replyCount}</span>
          {post.images?.length > 0 && <span className="inline-flex items-center gap-1 text-sm font-bold text-content-secondary"><PiImageDuotone className="size-4" aria-hidden="true" /><span className="sr-only">Images:</span> {post.images.length}</span>}
        </div>
        {!dense && <div className="relative z-10 min-w-0"><Reactions targetKind="post" targetId={post.id} counts={post.reactions} mine={post.myReactions} compact own={post.author?.isMe} /></div>}
      </div>
    </motion.article>
  );
}

/** "Load more" that also loads by itself when it scrolls into view (the button stays for keyboards and old browsers). */
export function LoadMore({ loading, onMore }) {
  const ref = useRef(null);
  const more = useRef(onMore);
  useEffect(() => { more.current = () => { if (!loading) onMore(); }; });
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return undefined;
    const io = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) more.current(); }, { rootMargin: "320px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <button ref={ref} type="button" onClick={() => more.current()} aria-busy={loading}
      className="mx-auto mt-5 flex min-h-11 items-center gap-2 rounded-full border border-hairline px-5 font-extrabold text-content-secondary transition-colors hover:border-primary-shade300 hover:text-content">
      {loading && <span className="size-4 animate-spin rounded-full border-2 border-primary-shade500 border-t-transparent" aria-hidden="true" />}
      {loading ? "Loading…" : "Load more"}
    </button>
  );
}
