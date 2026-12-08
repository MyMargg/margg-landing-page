// Vendored from student-web/src/components/interview-prep/FlashCardCard.jsx: CardFace and RoundButton, copied
// unchanged (the file's Practice screen is a full-screen modal, so the landing page rebuilds that layout around them).
import React from "react";
import { motion } from "motion/react";
import { IoBookmark, IoBookmarkOutline, IoVolumeHigh } from "react-icons/io5";
import { pressable } from "../../utils/pressable";

const speak = (text) => {
  try {
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
  } catch { /* speech not supported */ }
};

const CardFace = ({ card, flipped, saved, onSave, onFlip, interactive }) => (
  <div className="relative h-full w-full [perspective:1400px]">
    <motion.div
      className="relative h-full w-full [transform-style:preserve-3d]"
      animate={{ rotateY: flipped ? 180 : 0 }}
      transition={{ type: "spring", stiffness: 200, damping: 22 }}
    >
      {[false, true].map((back) => (
        <div
          key={String(back)}
          {...pressable(interactive ? onFlip : undefined)}
          className={`absolute inset-0 flex flex-col rounded-3xl border p-8 [backface-visibility:hidden] ${back ? "border-transparent text-white [transform:rotateY(180deg)]" : "border-primary-shade200 text-content"} ${interactive ? "cursor-pointer" : ""}`}
          style={{ background: back ? "linear-gradient(150deg,#2f6fe4 0%,#4b3fd8 100%)" : "linear-gradient(180deg,#eee7f9 0%,#ffffff 45%)" }}
        >
          <div className="flex h-8 justify-end">
            {interactive && (
              <button type="button" aria-label={saved ? "Unsave card" : "Save card"} onClick={(e) => { e.stopPropagation(); onSave(); }} className="text-2xl">
                {saved ? <IoBookmark className={back ? "text-white" : "text-primary-shade600"} /> : <IoBookmarkOutline />}
              </button>
            )}
          </div>
          <p className="flex flex-1 items-center justify-center text-center text-3xl font-black leading-snug">
            {back ? card.answer : `“ ${card.question}`}
          </p>
          {interactive && <p className={`mb-3 text-center text-xs font-bold uppercase tracking-widest ${back ? "text-white/70" : "text-content-muted"}`}>{back ? "Answer" : "Tap to reveal the answer"}</p>}
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-xl font-black">{card.chapterName}</p>
              <p className={`truncate text-sm font-semibold underline ${back ? "text-white/80" : "text-content-secondary"}`}>{card.courseTitle}</p>
            </div>
            {interactive && (
              <button type="button" aria-label="Read aloud" onClick={(e) => { e.stopPropagation(); speak(back ? card.answer : card.question); }} className="text-2xl">
                <IoVolumeHigh />
              </button>
            )}
          </div>
        </div>
      ))}
    </motion.div>
  </div>
);

const RoundButton = ({ label, onClick, disabled, children, primary }) => (
  <motion.button
    type="button"
    aria-label={label}
    onClick={onClick}
    disabled={disabled}
    whileHover={disabled ? undefined : { scale: 1.08 }}
    whileTap={disabled ? undefined : { scale: 0.92 }}
    className={`grid size-12 place-items-center rounded-full text-xl font-black transition disabled:opacity-30 ${
      primary ? "bg-[linear-gradient(135deg,#5013c0,#7a4fd6)] text-white shadow-[0_10px_22px_-10px_rgba(80,19,192,0.7)]" : "bg-white text-primary-shade600 shadow-sm"
    }`}
  >
    {children}
  </motion.button>
);

export { CardFace, RoundButton };
