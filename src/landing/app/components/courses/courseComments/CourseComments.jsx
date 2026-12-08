// Chapter discussion: comments, replies, likes and @mentions (@tutor resolves to the course tutor).
import { Skeleton, SkeletonRows } from "../../ui/Skeleton";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PiChatCircleDotsDuotone } from "react-icons/pi";
import { AnimatePresence, motion } from "motion/react";

import { getAllComments, getMentionCandidates, publishComment, publishReaction } from "../../../shims/services/comments";

const LIKE = 1;
const TOKEN = /@\[([^\]]{1,80})\]\((user|tutor):(\d+)\)/g;
const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

const timeAgo = (value) => {
  const date = new Date(String(value).replace(" ", "T"));
  const secs = (date.getTime() - Date.now()) / 1000;
  if (Number.isNaN(secs)) return "";
  for (const [unit, size] of [["year", 31536000], ["month", 2592000], ["day", 86400], ["hour", 3600], ["minute", 60]]) {
    if (Math.abs(secs) >= size) return rtf.format(Math.round(secs / size), unit);
  }
  return "just now";
};
const initials = (name = "?") => name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
const likeOf = (comment) => comment.reactions?.find((r) => r.reactionId === LIKE) ?? { count: 0, userReacted: 0 };

// Comment text with mention tokens rendered as chips.
const MentionChip = ({ name, tutor }) => (
  <span className={`rounded-md px-1.5 py-0.5 font-bold ${tutor ? "bg-[#fff4dc] text-[#8a5a00]" : "bg-[#ede6fb] text-primary-shade600"}`}>
    @{name}
    {tutor && " · Tutor"}
  </span>
);
const escapeRe = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Comment text with mentions highlighted: stored tokens, plus plain "@Name" of anyone in this course.
const CommentText = ({ text, candidates = [] }) => {
  const names = candidates.map((c) => c.name).filter(Boolean).sort((a, b) => b.length - a.length);
  const plain = names.length ? new RegExp(`@(${names.map(escapeRe).join("|")})(?![\\w])`, "g") : null;
  const tutorName = candidates.find((c) => c.kind === "tutor")?.name;
  const highlightPlain = (chunk, keyBase) => {
    if (!plain || !chunk) return [chunk];
    const out = [];
    let last = 0;
    for (const m of chunk.matchAll(plain)) {
      out.push(chunk.slice(last, m.index));
      out.push(<MentionChip key={`${keyBase}-${m.index}`} name={m[1]} tutor={m[1] === tutorName} />);
      last = m.index + m[0].length;
    }
    out.push(chunk.slice(last));
    return out;
  };
  const parts = [];
  let last = 0;
  for (const m of String(text).matchAll(TOKEN)) {
    parts.push(...highlightPlain(text.slice(last, m.index), `p${last}`));
    parts.push(<MentionChip key={m.index} name={m[1]} tutor={m[2] === "tutor"} />);
    last = m.index + m[0].length;
  }
  parts.push(...highlightPlain(String(text).slice(last), `p${last}`));
  return <p className="whitespace-pre-line break-words text-[15px] leading-relaxed text-content">{parts}</p>;
};

const Avatar = ({ name, small }) => (
  <span
    className={`grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#b095e3] to-[#5013c0] font-black text-white ${small ? "size-8 text-xs" : "size-10 text-sm"}`}
    aria-hidden="true"
  >
    {initials(name)}
  </span>
);

// Textarea with an @mention picker. Picked names become tokens on submit.
const Composer = ({ candidates, onSubmit, placeholder, autoFocus, onCancel }) => {
  const [text, setText] = useState("");
  const [picked, setPicked] = useState([]);
  const [query, setQuery] = useState(null); // text after "@" while picking
  const [busy, setBusy] = useState(false);
  const ref = useRef(null);
  const tutor = candidates.find((c) => c.kind === "tutor");

  const [active, setActive] = useState(0);
  // "@" alone suggests the tutor; classmates appear once 3+ characters are typed.
  const matches = useMemo(() => {
    if (query === null) return [];
    const q = query.trim().toLowerCase();
    const tutorMatch = tutor && (!q || "tutor".startsWith(q) || tutor.name.toLowerCase().includes(q)) ? [tutor] : [];
    const people = q.length >= 3 ? candidates.filter((c) => c.kind !== "tutor" && c.name.toLowerCase().includes(q)) : [];
    return [...tutorMatch, ...people].slice(0, 6);
  }, [candidates, query, tutor]);
  useEffect(() => setActive(0), [query]);

  const onChange = (e) => {
    const value = e.target.value;
    setText(value);
    const before = value.slice(0, e.target.selectionStart);
    const m = before.match(/(^|\s)@([\w .-]{0,30})$/);
    setQuery(m ? m[2] : null);
  };

  const pick = (c) => {
    const el = ref.current;
    const caret = el.selectionStart;
    const start = text.slice(0, caret).lastIndexOf("@");
    const next = `${text.slice(0, start)}@${c.name} ${text.slice(caret)}`;
    setText(next);
    setPicked((p) => [...p.filter((x) => x.name !== c.name), c]);
    setQuery(null);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + c.name.length + 2;
      el.setSelectionRange(pos, pos);
    });
  };

  const submit = async () => {
    let body = text.trim();
    if (!body || busy) return;
    // Any course member written as @Name becomes a mention (picked from the list or typed in full).
    // Longest names first so "Asha" does not eat "Asha Demo".
    const known = [...new Map([...candidates, ...picked].map((c) => [`${c.kind}-${c.id}`, c])).values()];
    for (const c of known.sort((a, b) => b.name.length - a.name.length)) {
      body = body.replace(new RegExp(`@${escapeRe(c.name)}(?![\\w\\]])`, "g"), `@[${c.name}](${c.kind}:${c.id})`);
    }
    if (tutor) body = body.replace(/(^|\s)@tutor\b/gi, `$1@[${tutor.name}](tutor:${tutor.id})`);
    setBusy(true);
    const ok = await onSubmit(body);
    setBusy(false);
    if (ok) {
      setText("");
      setPicked([]);
    }
  };

  return (
    <div className="relative">
      <div className="flex items-end gap-2 rounded-2xl border border-primary-shade200 bg-white p-2 transition-colors focus-within:border-primary-shade400">
        <textarea
          ref={ref}
          rows={2}
          value={text}
          autoFocus={autoFocus}
          onChange={onChange}
          role="combobox"
          aria-expanded={query !== null && matches.length > 0}
          aria-controls="mention-list"
          aria-activedescendant={query !== null && matches[active] ? `mention-${matches[active].kind}-${matches[active].id}` : undefined}
          onKeyDown={(e) => {
            const open = query !== null && matches.length > 0;
            if (open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
              e.preventDefault();
              setActive((i) => (i + (e.key === "ArrowDown" ? 1 : -1) + matches.length) % matches.length);
            } else if (open && (e.key === "Enter" || e.key === "Tab")) {
              e.preventDefault();
              pick(matches[active] ?? matches[0]);
            } else if (e.key === "Escape") {
              e.stopPropagation();
              if (query !== null) setQuery(null);
              else onCancel?.();
            } else if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit();
          }}
          placeholder={placeholder}
          aria-label={placeholder}
          className="min-h-12 flex-1 resize-none bg-transparent px-2 py-1.5 text-[15px] text-content outline-none focus-visible:outline-none placeholder:text-content-muted"
        />
        {onCancel && (
          <button type="button" onClick={onCancel} className="rounded-xl px-3 py-2 text-sm font-bold text-content-secondary hover:bg-primary-shade50">
            Cancel
          </button>
        )}
        <button
          type="button"
          onClick={submit}
          disabled={!text.trim() || busy}
          className="rounded-xl bg-[linear-gradient(135deg,#5013c0,#7a4fd6)] px-4 py-2 text-sm font-bold text-white disabled:opacity-40"
        >
          {busy ? "Posting…" : "Post"}
        </button>
      </div>
      <p className="mt-1 px-1 text-xs text-content-muted">Type @tutor to ask the tutor, or @ and 3 letters of a name to mention a classmate.</p>
      <AnimatePresence>
        {query !== null && matches.length > 0 && (
          <motion.ul
            id="mention-list"
            role="listbox"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute left-2 top-full z-20 mt-1 w-64 overflow-hidden rounded-xl border border-hairline bg-white py-1 shadow-xl"
          >
            {matches.map((c, i) => (
              <li key={`${c.kind}-${c.id}`}>
                <button
                  type="button"
                  id={`mention-${c.kind}-${c.id}`}
                  role="option"
                  aria-selected={i === active}
                  tabIndex={-1}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => pick(c)}
                  className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm ${i === active ? "bg-primary-shade50" : ""}`}
                >
                  <Avatar name={c.name} small />
                  <span className="flex-1 truncate font-semibold text-content">{c.name}</span>
                  {c.kind === "tutor" && <span className="rounded bg-[#fff4dc] px-1.5 text-[10px] font-bold text-[#8a5a00]">TUTOR</span>}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
};

const Comment = ({ comment, candidates, onLike, onReply, isReply }) => {
  const [replying, setReplying] = useState(false);
  const [showReplies, setShowReplies] = useState(true);
  const like = likeOf(comment);
  const replies = comment.nestedComments ?? [];

  return (
    <motion.li initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="flex gap-3">
      <Avatar name={comment.commentedBy} small={isReply} />
      <div className="min-w-0 flex-1">
        <div data-focus={`comment-${comment.commentId}`} className={`rounded-2xl rounded-tl-sm px-4 py-3 ${comment.isTutor ? "bg-primary-shade100 ring-1 ring-primary-shade300/60" : "bg-primary-shade50/70"}`}>
          <div className="mb-1 flex flex-wrap items-center gap-x-2 text-sm">
            <span className="font-black text-content">{comment.commentedBy}</span>
            {Boolean(comment.isTutor) && (
              <span className="rounded-full bg-[linear-gradient(135deg,#5013c0,#7a4fd6)] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">Tutor</span>
            )}
            {!comment.isTutor && Number(comment.userXpPoints) > 0 && (
              <span className="rounded-full bg-white px-2 text-[11px] font-bold text-primary-shade600">⚡ {comment.userXpPoints} XP</span>
            )}
            <span className="text-xs font-medium text-content-muted">{timeAgo(comment.commentedAt)}</span>
          </div>
          <CommentText text={comment.comment} candidates={candidates} />
        </div>
        <div className="mt-1 flex items-center gap-4 px-2 text-xs font-bold text-content-secondary">
          <motion.button
            type="button"
            whileTap={{ scale: 1.3 }}
            onClick={() => onLike(comment)}
            aria-pressed={Boolean(like.userReacted)}
            className={like.userReacted ? "text-[#e0375f]" : "hover:text-content"}
          >
            {like.userReacted ? "♥" : "♡"} {like.count || ""} Like
          </motion.button>
          {!isReply && (
            <button type="button" onClick={() => setReplying((v) => !v)} className="hover:text-content">
              Reply
            </button>
          )}
          {!isReply && replies.length > 0 && (
            <button
              type="button"
              onClick={() => setShowReplies((v) => !v)}
              aria-expanded={showReplies}
              className="rounded-md text-primary-shade600 hover:text-primary-shade900"
            >
              {showReplies ? "Hide" : "View"} {replies.length} {replies.length === 1 ? "reply" : "replies"}
            </button>
          )}
        </div>
        {replying && (
          <div className="mt-2">
            <Composer
              candidates={candidates}
              autoFocus
              placeholder={`Reply to ${comment.commentedBy}…`}
              onCancel={() => setReplying(false)}
              onSubmit={async (text) => {
                // The reply box stays open after posting so a thread can continue; Cancel closes it.
                const ok = await onReply(comment, text);
                if (ok) setShowReplies(true);
                return ok;
              }}
            />
          </div>
        )}
        {replies.length > 0 && (
          // Height animates via grid rows (0fr <-> 1fr): smooth, no measuring, no scaling of the content.
          <div
            className="grid transition-[grid-template-rows,opacity] duration-300 ease-out"
            style={{ gridTemplateRows: showReplies ? "1fr" : "0fr", opacity: showReplies ? 1 : 0 }}
            aria-hidden={!showReplies}
            inert={!showReplies}
          >
            <div className="min-h-0 overflow-hidden">
              <ul className="mt-3 flex flex-col gap-3 border-l-2 border-primary-shade200 pl-3">
                {replies.map((r) => (
                  <Comment key={r.commentId} comment={r} candidates={candidates} onLike={onLike} isReply />
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </motion.li>
  );
};

const CourseComments = ({ chapterId, roadmapCourseId }) => {
  const [comments, setComments] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [candidates, setCandidates] = useState([]);
  const [error, setError] = useState("");

  const load = useCallback(
    async (nextPage) => {
      setLoading(true);
      const res = await getAllComments({ chapterId, roadmapCourseId, page: nextPage });
      if (res?.success) {
        setComments((prev) => (nextPage === 1 ? res.data.comments : [...prev, ...res.data.comments]));
        setTotal(res.data.totalCount ?? 0);
        setPage(nextPage);
      }
      setLoading(false);
    },
    [chapterId, roadmapCourseId],
  );

  useEffect(() => {
    if (!roadmapCourseId) return;
    load(1);
    getMentionCandidates(roadmapCourseId).then((res) => res?.success && setCandidates(res.data.candidates));
  }, [load, roadmapCourseId]);

  // Apply a change to a comment or a reply anywhere in the tree.
  const update = (id, fn) =>
    setComments((list) =>
      list.map((c) =>
        c.commentId === id ? fn(c) : { ...c, nestedComments: (c.nestedComments ?? []).map((r) => (r.commentId === id ? fn(r) : r)) },
      ),
    );

  const toggleLike = async (comment) => {
    const flip = (c) => {
      const like = likeOf(c);
      const reacted = !like.userReacted;
      const next = { reactionId: LIKE, reactionName: "like", count: Math.max(0, (Number(like.count) || 0) + (reacted ? 1 : -1)), userReacted: reacted ? 1 : 0 };
      return { ...c, reactions: [...(c.reactions ?? []).filter((r) => r.reactionId !== LIKE), next] };
    };
    update(comment.commentId, flip);
    const res = await publishReaction({ commentId: comment.commentId, reactionId: LIKE });
    if (!res?.success) update(comment.commentId, flip); // roll back
  };

  const post = async (text, parent) => {
    setError("");
    const res = await publishComment({ roadmapCourseId, chapterId, comment: text, parentCommentId: parent?.commentId ?? null });
    const created = res?.data?.data;
    if (!res?.success || !created) {
      setError("Couldn’t post your comment. Please try again.");
      return false;
    }
    const fresh = { ...created, commentedAt: created.commentedAt ?? created.createdAt, reactions: [], nestedComments: [] };
    if (parent) update(parent.commentId, (c) => ({ ...c, nestedComments: [fresh, ...(c.nestedComments ?? [])] }));
    else {
      setComments((list) => [fresh, ...list]);
      setTotal((t) => t + 1);
    }
    return true;
  };

  return (
    <section className="flex flex-col gap-5 py-2">
      <header className="flex items-center gap-3">
        <h3 className="text-xl font-black text-content">Discussion</h3>
        <span className="rounded-full bg-primary-shade50 px-3 py-0.5 text-sm font-black text-primary-shade600">{total}</span>
      </header>

      <Composer candidates={candidates} placeholder="Share a thought or ask a question…" onSubmit={(text) => post(text)} />
      {error && <p role="alert" className="text-sm font-semibold text-[#cb3a3a]">{error}</p>}

      {!loading && comments.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-10 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-primary-shade50 text-primary-shade600" aria-hidden="true"><PiChatCircleDotsDuotone className="size-7" /></span>
          <p className="font-bold text-content">Start the conversation</p>
          <p className="text-sm text-content-secondary">Be the first to share a tip or ask @tutor a question.</p>
        </div>
      ) : (
        <ul className="flex flex-col gap-5">
          {comments.map((c) => (
            <Comment key={c.commentId} comment={c} candidates={candidates} onLike={toggleLike} onReply={(parent, text) => post(text, parent)} />
          ))}
        </ul>
      )}

      {loading && <SkeletonRows rows={3} className="h-20" label="Loading comments" />}
      {!loading && comments.length < total && (
        <button type="button" onClick={() => load(page + 1)} className="mx-auto rounded-full border border-primary-shade200 px-5 py-2 text-sm font-bold text-primary-shade600 hover:bg-primary-shade50">
          Load more comments
        </button>
      )}
    </section>
  );
};

export default CourseComments;
