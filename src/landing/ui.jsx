// Shared building blocks: on-scroll reveal, section headings and glass panels.
import { useEffect, useRef, useState } from "react";

/** True once the element has scrolled into view (stays true). */
export function useInView(options = { rootMargin: "0px 0px -12% 0px" }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setSeen(true); io.disconnect(); }
    }, options);
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return [ref, seen];
}

/** Fades and lifts its child in when scrolled into view. Server-rendered visible; hidden only once JS runs. */
export function Reveal({ as: Tag = "div", delay = 0, className = "", children, ...rest }) {
  const [ref, seen] = useInView();
  return (
    <Tag ref={ref} className={`reveal ${seen ? "in" : ""} ${className}`} style={{ "--d": `${delay}ms` }} {...rest}>
      {children}
    </Tag>
  );
}

export function SectionHead({ index, label, title, children, center = false, light = false, id }) {
  return (
    <div className={`${center ? "mx-auto text-center" : ""} max-w-3xl`}>
      <Reveal as="p" className={`label ${light ? "text-violet-600" : "text-violet-400"}`}>
        {index && <span className={light ? "text-ink-soft" : "text-violet-300/80"}>{index} — </span>}{label}
      </Reveal>
      <Reveal as="h2" id={id} delay={80} className={`display mt-5 text-[clamp(2.5rem,6.4vw,5.5rem)] ${light ? "text-ink" : ""}`}>{title}</Reveal>
      {children && <Reveal as="p" delay={160} className={`lede mt-6 text-[clamp(1.05rem,1.4vw,1.25rem)] leading-relaxed ${light ? "text-ink-soft" : "text-violet-200/70"} ${center ? "mx-auto" : ""} max-w-2xl`}>{children}</Reveal>}
    </div>
  );
}

const glow = (e) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
};

/** Glass panel with a gradient hairline and a pointer-following light. */
export function Panel({ as: Tag = "div", className = "", children, ...rest }) {
  return <Tag onPointerMove={glow} className={`panel panel-glow ${className}`} {...rest}>{children}</Tag>;
}
