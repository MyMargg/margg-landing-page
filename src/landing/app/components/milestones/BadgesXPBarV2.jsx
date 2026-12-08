// XP progress to the next level, from /rewards/achievements. The avatar rides the end of the fill.
import React from "react";
import { motion } from "motion/react";

import { CountUp } from "../ui/motion";
import { levelLabel, tierIcon } from "../profile/BadgesCarousel";
import { useMyAvatar } from "../ui/avatars";

const EASE = [0.2, 0.8, 0.2, 1];

const BadgesXPBarV2 = ({ achievements }) => {
  const avatar = useMyAvatar("profile");
  if (!achievements) return <div className="h-36 w-full animate-pulse rounded-3xl bg-primary-shade50" aria-label="Loading XP" />;
  const current = achievements.currentLevel;
  const next = achievements.progressToNextLevel;
  const percent = Math.min(100, Math.max(0, next?.progressPercentage ?? 100));

  return (
    <div className="surface-raised w-full rounded-3xl border border-hairline p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <div className="flex items-center gap-3">
          <img src={tierIcon(current?.tier)} alt="" className="size-10" />
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-content-secondary">Level</p>
            <p className="whitespace-nowrap font-black text-content">{levelLabel(current)}</p>
          </div>
        </div>
        <p className="text-2xl font-black text-content sm:text-3xl">
          <CountUp value={current?.totalXp ?? 0} /> <span className="text-sm font-bold text-content-secondary">XP</span>
        </p>
        {next?.nextLevel && (
          <div className="flex items-center gap-3 text-right">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-content-secondary">Next</p>
              <p className="whitespace-nowrap font-black text-content">{levelLabel(next.nextLevel)}</p>
            </div>
            <motion.img
              src={tierIcon(next.nextLevel.tier)}
              alt=""
              className="size-10"
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>
        )}
      </div>

      <div className="relative mt-6 h-4 rounded-full bg-primary-shade50 shadow-[inset_0_2px_4px_rgba(48,11,115,0.12)]">
        {/* The avatar rides inside the fill's end, so the fill never pokes out past it; min width = avatar size. */}
        <motion.div
          className="relative h-full min-w-9 rounded-full bg-[linear-gradient(90deg,#d3c4ef_0%,#815fc4_55%,#5013c0_100%)] shadow-[0_4px_12px_-4px_rgba(80,19,192,0.6)]"
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 1.1, ease: EASE }}
        >
          <img
            src={avatar}
            alt=""
            className="absolute right-0 top-1/2 size-9 -translate-y-1/2 rounded-full border-[3px] border-white shadow-lg"
          />
        </motion.div>
      </div>

      <div className="mt-3 flex justify-between text-sm font-semibold text-content-secondary">
        <span>
          {next?.nextLevel ? (
            <>
              <span className="font-black text-content">{next.xpNeededForNext} XP</span> to unlock {levelLabel(next.nextLevel)}
            </>
          ) : (
            "You’ve reached the highest level"
          )}
        </span>
        <span className="font-black text-content">
          <CountUp value={Math.round(percent)} suffix="%" />
        </span>
      </div>
    </div>
  );
};

export default BadgesXPBarV2;
