// libs
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { motion, MotionConfig } from "motion/react";

// components
import IsoBlock from "./IsoBlock";

// images
import { useMyAvatar } from "../ui/avatars";

const ROW = 150; // vertical distance between blocks
const SECTION_ROW = 110; // extra space for a section divider (clears the avatar above the first block)
const LANES = [50, 24, 50, 76]; // x as % of width: the Duolingo-style snake
const AVATAR_LIFT = 66; // avatar bottom rests on the block top, as in Figma
const POP = { type: "spring", stiffness: 260, damping: 17 };

// Lay out blocks (x in %, y in px) and the section dividers that precede them.
export const layoutPath = (courses) => {
  let y = 40;
  const dividers = [];
  const points = courses.map((course, i) => {
    if (course.section && course.section !== courses[i - 1]?.section) {
      dividers.push({ label: course.section, y: y - 6 });
      y += SECTION_ROW;
    }
    const point = { x: LANES[i % LANES.length], y };
    y += ROW;
    return point;
  });
  return { points, dividers, height: y };
};

const BLOCK_TOP = 22; // the iso block's top apex is 26px above its point; ending 4px lower tucks the line under it
const CORNER = 12; // rounded elbow radius, px

// Straight elbows in real pixels (x from % of `width`): out of the block's side, across, then down into the next
// block. Pixel coordinates keep the SVG uniformly scaled, so the line-drawing animation reaches every block in every
// browser (a stretched viewBox + non-scaling-stroke makes Safari/WebKit stop the dash short of the block).
const elbows = (pts, width) =>
  pts.reduce((d, p, i) => {
    if (!i) return "";
    const x0 = (pts[i - 1].x * width) / 100;
    const y0 = pts[i - 1].y;
    const x = (p.x * width) / 100;
    const dir = Math.sign(x - x0);
    const r = Math.min(CORNER, Math.abs(x - x0) / 2);
    return `${d} M ${x0} ${y0} L ${x - dir * r} ${y0} Q ${x} ${y0} ${x} ${y0 + r} L ${x} ${p.y - BLOCK_TOP}`;
  }, "");

const AVATAR = 40; // size-10
const HOP = 0.34; // seconds per hop
const WALK_DELAY = 0.9; // let the blocks land first

// Game-style walk along the connector between two blocks: off the block, across the elbow, down the
// line, onto the next block — one hop per waypoint, so the avatar never cuts a corner or skips a stop.
export const walkKeyframes = (from, to) => {
  const stand = (x, lineY) => ({ x, top: lineY - AVATAR }); // feet on the line
  const across = [1, 2, 3].map((k) => stand(from.x + ((to.x - from.x) * k) / 3, from.y));
  const downTo = to.y - BLOCK_TOP;
  const down = [1, 2].map((k) => stand(to.x, from.y + ((downTo - from.y) * k) / 2));
  const stops = [{ x: from.x, top: from.y - AVATAR_LIFT }, ...across, ...down, { x: to.x, top: to.y - AVATAR_LIFT }];
  const left = [`${stops[0].x}%`];
  const top = [stops[0].top];
  for (let i = 1; i < stops.length; i += 1) {
    const a = stops[i - 1];
    const b = stops[i];
    left.push(`${(a.x + b.x) / 2}%`, `${b.x}%`);
    top.push(Math.min(a.top, b.top) - 18, b.top); // the hop's peak, then the landing
  }
  return { left, top, hops: stops.length - 1 };
};

/**
 * Animated roadmap path. `hopFrom` (index) makes the avatar start on that block and hop to
 * `currentIndex` (course completed); without it the avatar drops onto the current block.
 */
const RoadmapPath = ({ courses, currentIndex, hopFrom = null, onCourseClick, autoScroll = true, onArrive }) => {
  const avatar = useMyAvatar("journey");
  const currentRef = useRef(null);
  const boxRef = useRef(null);
  const [width, setWidth] = useState(0);
  // Track the container width; the observer is disconnected on unmount.
  useLayoutEffect(() => {
    const el = boxRef.current;
    if (!el) return undefined;
    setWidth(el.clientWidth);
    if (typeof ResizeObserver === "undefined") return undefined; // keep the first measurement
    const ro = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const walking = hopFrom != null && hopFrom !== currentIndex;
  const [arrived, setArrived] = useState(!walking);
  const { points, dividers, height } = layoutPath(courses);
  const intro = Math.min(courses.length, 10) * 0.09 + 0.35; // when the last block has landed
  const from = points[hopFrom ?? currentIndex];
  const to = points[currentIndex];

  useEffect(() => {
    if (!autoScroll) return undefined;
    const t = setTimeout(
      () => currentRef.current?.scrollIntoView?.({ behavior: "smooth", block: "center" }),
      hopFrom == null ? intro * 1000 : 200,
    );
    return () => clearTimeout(t);
  }, [autoScroll, hopFrom, intro]);

  const walk = useMemo(() => (walking && from && to ? walkKeyframes(from, to) : null), [walking, from, to]);
  const walkSeconds = walk ? walk.hops * HOP : 0;
  // The destination unlocks only when the avatar lands on it.
  useEffect(() => {
    if (!walk) return undefined;
    const t = setTimeout(() => {
      setArrived(true);
      onArrive?.();
    }, (WALK_DELAY + walkSeconds) * 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [walk]);

  if (!to) return null;

  return (
    <MotionConfig reducedMotion="user">
      <div ref={boxRef} className="relative w-full" style={{ height }}>
        {width > 0 && <svg
          className="absolute inset-0 overflow-visible"
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          aria-hidden="true"
        >
          <motion.path
            d={elbows(points, width)}
            fill="none"
            stroke="#d3c4ef"
            strokeOpacity="0.28"
            strokeWidth="2"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.2, ease: "easeInOut" }}
          />
          {currentIndex > 0 && (
            <motion.path
              d={elbows(points.slice(0, currentIndex + 1), width)}
              fill="none"
              stroke="#d3c4ef"
              strokeWidth="2.5"
              initial={{ pathLength: hopFrom == null ? 0 : (hopFrom / currentIndex) }}
              animate={{ pathLength: 1 }}
              transition={{ duration: hopFrom == null ? 1 : walkSeconds || 0.8, delay: hopFrom == null ? 0.5 : WALK_DELAY, ease: "linear" }}
            />
          )}
        </svg>}

        {dividers.map(({ label, y }, i) => (
          <motion.div
            key={label}
            className="absolute inset-x-0 flex items-center gap-3"
            style={{ top: y - 14 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 + i * 0.2 }}
          >
            <span className="flex-1 border-t-2 border-dashed border-primary-shade350/50" />
            <span className="rounded bg-[#463173] px-2 py-1.5 text-base font-bold text-white">{label}</span>
            <span className="flex-1 border-t-2 border-dashed border-primary-shade350/50" />
          </motion.div>
        ))}

        {courses.map((course, i) => {
          const { x, y } = points[i];
          const isCurrent = i === currentIndex;
          const locked = !course.done && (!isCurrent || !arrived);
          return (
            <motion.button
              type="button"
              key={course.roadmapCourseId}
              ref={isCurrent ? currentRef : undefined}
              onClick={() => onCourseClick?.(course)}
              disabled={!onCourseClick}
              className="absolute flex w-40 -translate-x-1/2 flex-col items-center gap-1 text-center disabled:cursor-default"
              style={{ left: `${x}%`, top: y - 26 }}
              initial={{ opacity: 0, scale: 0.3, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ ...POP, delay: 0.15 + Math.min(i, 10) * 0.09 }}
              whileHover={onCourseClick ? { scale: 1.06 } : undefined}
              whileTap={onCourseClick ? { scale: 0.95 } : undefined}
            >
              <span className="relative">
                {isCurrent && (
                  <motion.span
                    className="absolute -inset-5 rounded-full bg-[#b095e3] blur-2xl"
                    animate={{ opacity: [0.35, 0.8, 0.35] }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                  />
                )}
                <motion.span
                  className="relative block"
                  animate={isCurrent ? { y: [0, -4, 0] } : undefined}
                  transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                >
                  <IsoBlock locked={locked} />
                </motion.span>
                {isCurrent && walk && arrived && (
                  <motion.span
                    className="pointer-events-none absolute -inset-6 rounded-full border-4 border-[#ffd27a]"
                    initial={{ scale: 0.3, opacity: 1 }}
                    animate={{ scale: 1.8, opacity: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                  />
                )}
              </span>
              <span className={locked ? "opacity-30" : undefined}>
                <span className="block text-sm font-semibold leading-tight text-white">{course.title}</span>
                <span className="block text-[10px] font-medium tracking-wide text-primary-shade350">
                  ({course.totalModules} Modules)
                </span>
              </span>
            </motion.button>
          );
        })}

        {/* Avatar: drops in, or hops from the finished block to the next one. */}
        <motion.div
          className="pointer-events-none absolute z-10 size-10 -translate-x-1/2 rounded-full border-2 border-primary-shade350 overflow-hidden shadow-[0_6px_24px_rgba(176,149,227,0.6)]"
          style={{ originY: 1 }}
          initial={
            walk
              ? { left: walk.left[0], top: walk.top[0], opacity: 1, scale: 1 }
              : { left: `${to.x}%`, top: to.y - AVATAR_LIFT - 60, opacity: 0, scale: 0.6 }
          }
          animate={
            walk
              ? { left: walk.left, top: walk.top, scaleY: [1, ...Array.from({ length: walk.hops }, () => [1.06, 0.88]).flat()] }
              : { left: `${to.x}%`, top: to.y - AVATAR_LIFT, opacity: 1, scale: 1, scaleY: [1, 1, 0.82, 1] }
          }
          transition={
            walk
              ? { delay: WALK_DELAY, duration: walkSeconds, ease: "easeInOut" }
              : { delay: intro, type: "spring", stiffness: 380, damping: 14, scaleY: { delay: intro + 0.25, duration: 0.35 } }
          }
        >
          <img src={avatar} alt="" className="size-full object-cover" />
        </motion.div>


      </div>
    </MotionConfig>
  );
};

export default RoadmapPath;
