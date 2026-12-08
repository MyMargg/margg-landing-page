// libs
import React from "react";
import { motion } from "motion/react";

// One shell for every Preparation card: illustration panel on top, content below, action pinned to the bottom.
const PrepCard = ({ art, artAlt = "", glow = "#b095e3", eyebrow, badge, title, children, footer }) => (
  <motion.article
    className="surface-card group flex h-full flex-col overflow-hidden rounded-[28px] border border-hairline"
    style={{ boxShadow: "var(--sem-utility-card-shadow)" }}
    whileHover={{ y: -4 }}
    transition={{ type: "spring", stiffness: 300, damping: 24 }}
  >
    <div
      className="relative grid h-44 place-items-center overflow-hidden"
      style={{ background: `radial-gradient(120% 90% at 50% 100%, ${glow}55 0%, transparent 60%), linear-gradient(180deg, #f6f2fd 0%, #ffffff 100%)` }}
    >
      {badge && (
        <span className="absolute left-5 top-5 rounded-full border border-primary-shade200 bg-white/80 px-3 py-1 text-xs font-bold text-primary-shade600">
          {badge}
        </span>
      )}
      <motion.img
        src={art}
        alt={artAlt}
        className="h-36 w-auto object-contain drop-shadow-[0_16px_24px_rgba(80,19,192,0.18)] transition-transform duration-500 group-hover:scale-105"
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
    <div className="flex flex-1 flex-col gap-4 p-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary-shade600">{eyebrow}</p>
        <h3 className="mt-1 text-2xl font-black text-content">{title}</h3>
      </div>
      <div className="flex flex-1 flex-col gap-4">{children}</div>
      {footer}
    </div>
  </motion.article>
);

// Small labelled number used inside the cards.
export const PrepStat = ({ label, value }) => (
  <div className="rounded-2xl border border-hairline bg-primary-shade50/60 px-4 py-3">
    <p className="text-xl font-black text-content">{value}</p>
    <p className="text-xs font-bold text-content-secondary">{label}</p>
  </div>
);

export default PrepCard;
