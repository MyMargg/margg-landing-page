// Margo the owl: an SVG mascot with moods. idle = slow bob + blink, thinking = eyes up + dots, happy = smiling
// eyes + wing wave, confused = head tilt. The pupils follow the pointer (off with reduced motion).
import React, { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";

export const MASCOT = "Margo";

export default function Owl({ mood = "idle", className = "size-16", title }) {
  const reduce = useReducedMotion();
  const svg = useRef(null);
  const pupils = useRef([]);

  useEffect(() => {
    if (reduce || mood === "thinking" || mood === "happy") return undefined;
    let frame = 0;
    const onMove = (e) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = svg.current?.getBoundingClientRect();
        if (!box) return;
        const dx = e.clientX - (box.left + box.width / 2);
        const dy = e.clientY - (box.top + box.height * 0.42);
        const d = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, d / 260) * 2.6;
        for (const p of pupils.current) p?.setAttribute("transform", `translate(${((dx / d) * k).toFixed(2)} ${((dy / d) * k).toFixed(2)})`);
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => { cancelAnimationFrame(frame); window.removeEventListener("pointermove", onMove); };
  }, [reduce, mood]);

  const still = reduce ? {} : undefined;
  const body = {
    idle: { y: [0, -2.5, 0], rotate: 0, transition: { duration: 3.2, repeat: Infinity, ease: "easeInOut" } },
    thinking: { y: [0, -1.5, 0], rotate: -4, transition: { duration: 1.6, repeat: Infinity, ease: "easeInOut" } },
    happy: { y: [0, -6, 0], rotate: 0, transition: { duration: 0.55, repeat: 1, ease: "easeOut" } },
    confused: { y: 0, rotate: [0, 8, 6], transition: { duration: 0.5, ease: "easeOut" } },
  }[mood];
  const eyesClosed = mood === "happy";
  const look = mood === "thinking" ? "translate(-1.6 -2.2)" : undefined;

  return (
    <motion.svg ref={svg} viewBox="0 0 64 64" className={`${className} overflow-visible`} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}
      animate={still ?? body} style={{ transformOrigin: "50% 90%" }}>
      <defs>
        <linearGradient id="margo-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7c4ddb" /><stop offset="1" stopColor="#4512a8" /></linearGradient>
        <linearGradient id="margo-belly" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#efe6ff" /><stop offset="1" stopColor="#d9c8fb" /></linearGradient>
      </defs>
      <ellipse cx="32" cy="61" rx="15" ry="2.4" fill="#2a0a66" opacity="0.18" />
      {/* ear tufts */}
      <path d="M14 16 L18 4 L24 13 Z" fill="#5a22c2" />
      <path d="M50 16 L46 4 L40 13 Z" fill="#5a22c2" />
      {/* wings */}
      <motion.path d="M10 34 C4 40 6 50 14 52 C14 44 14 38 10 34 Z" fill="#3a0e91" style={{ transformOrigin: "14px 36px" }}
        animate={!reduce && mood === "happy" ? { rotate: [0, -28, 0, -28, 0] } : { rotate: 0 }} transition={{ duration: 0.9 }} />
      <path d="M54 34 C60 40 58 50 50 52 C50 44 50 38 54 34 Z" fill="#3a0e91" />
      {/* body */}
      <path d="M32 9 C47 9 54 20 54 33 C54 48 45 58 32 58 C19 58 10 48 10 33 C10 20 17 9 32 9 Z" fill="url(#margo-body)" />
      <path d="M32 30 C41 30 45 38 45 45 C45 52 39 56 32 56 C25 56 19 52 19 45 C19 38 23 30 32 30 Z" fill="url(#margo-belly)" />
      <path d="M26 42 q2 2 4 0 M34 42 q2 2 4 0 M29 48 q2 2 4 0" stroke="#b9a0ee" strokeWidth="1.3" fill="none" strokeLinecap="round" />
      {/* face disc */}
      <circle cx="23" cy="25" r="9" fill="#fff" />
      <circle cx="41" cy="25" r="9" fill="#fff" />
      {eyesClosed ? (
        <g stroke="#230755" strokeWidth="2.4" fill="none" strokeLinecap="round">
          <path d="M18.5 26 q4.5 -5 9 0" /><path d="M36.5 26 q4.5 -5 9 0" />
        </g>
      ) : (
        <motion.g animate={reduce ? undefined : { scaleY: [1, 1, 0.1, 1, 1] }} transition={{ duration: 4.5, times: [0, 0.9, 0.93, 0.96, 1], repeat: Infinity }} style={{ transformOrigin: "32px 25px" }}>
          <g ref={(el) => { pupils.current[0] = el; }} transform={look}><circle cx="23" cy="25" r="4.4" fill="#230755" /><circle cx="24.6" cy="23.4" r="1.4" fill="#fff" /></g>
          <g ref={(el) => { pupils.current[1] = el; }} transform={look}><circle cx="41" cy="25" r="4.4" fill="#230755" /><circle cx="42.6" cy="23.4" r="1.4" fill="#fff" /></g>
        </motion.g>
      )}
      {mood === "confused" && <path d="M35 14.5 q6 -3 11 0.5" stroke="#230755" strokeWidth="2" fill="none" strokeLinecap="round" />}
      {/* beak */}
      <path d="M29 31 L35 31 L32 36 Z" fill="#ffb547" stroke="#e8902a" strokeWidth="0.8" strokeLinejoin="round" />
      {/* cheeks */}
      <circle cx="16" cy="33" r="2.4" fill="#f9a8d4" opacity={mood === "happy" ? 0.9 : 0.45} />
      <circle cx="48" cy="33" r="2.4" fill="#f9a8d4" opacity={mood === "happy" ? 0.9 : 0.45} />
      {/* graduation cap */}
      <g>
        <path d="M19 8 L32 2 L45 8 L32 14 Z" fill="#230755" />
        <path d="M24 10.5 V14 C27 16.5 37 16.5 40 14 V10.5 L32 14 Z" fill="#2f0b75" />
        <motion.g style={{ transformOrigin: "44px 8px" }} animate={reduce ? undefined : { rotate: [0, 10, 0] }} transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}>
          <path d="M44 8 V15" stroke="#ffd27a" strokeWidth="1.2" />
          <circle cx="44" cy="16" r="1.6" fill="#ffd27a" />
        </motion.g>
      </g>
      {mood === "thinking" && !reduce && [0, 1, 2].map((i) => (
        <motion.circle key={i} cx={52 + i * 5} cy={8 - i * 3} r={1.4 + i * 0.5} fill="#b095e3"
          animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1.2, delay: i * 0.2, repeat: Infinity }} />
      ))}
    </motion.svg>
  );
}
