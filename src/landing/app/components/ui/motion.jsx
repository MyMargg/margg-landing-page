// Small, reusable motion primitives. All animate transform/opacity or text only, and honour reduced motion.
import React, { useEffect, useRef } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";

const EASE = [0.2, 0.8, 0.2, 1];

// Children cascade in one after another.
export const cascade = {
  container: { hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } } },
  item: {
    hidden: { opacity: 0, y: 18, scale: 0.98 },
    show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5, ease: EASE } },
  },
};

// Counts from 0 to `value` once it changes; writes text directly, so no React re-render per frame.
export const CountUp = ({ value = 0, suffix = "", duration = 1.1 }) => {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const node = ref.current;
    const target = Number(value) || 0;
    if (!node) return undefined;
    if (reduced) {
      node.textContent = `${target}${suffix}`;
      return undefined;
    }
    const controls = animate(0, target, {
      duration,
      ease: EASE,
      onUpdate: (v) => { node.textContent = `${Math.round(v)}${suffix}`; },
    });
    return () => controls.stop();
  }, [value, suffix, duration, reduced]);
  return <span ref={ref}>{`${Number(value) || 0}${suffix}`}</span>;
};

// Gentle 3D tilt toward the pointer (mouse/pen only), springing back on leave.
export const Tilt = ({ children, className = "", max = 5 }) => {
  const reduced = useReducedMotion();
  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);
  const spring = { stiffness: 220, damping: 18 };
  const rotateX = useSpring(useTransform(y, [0, 1], [max, -max]), spring);
  const rotateY = useSpring(useTransform(x, [0, 1], [-max, max]), spring);

  if (reduced) return <div className={className}>{children}</div>;

  const onMove = (e) => {
    if (e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left) / r.width);
    y.set((e.clientY - r.top) / r.height);
  };
  const reset = () => { x.set(0.5); y.set(0.5); };

  return (
    <motion.div
      className={className}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      onPointerMove={onMove}
      onPointerLeave={reset}
    >
      {children}
    </motion.div>
  );
};
