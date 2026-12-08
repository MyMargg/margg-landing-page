// Leaderboard rows (name card + rank) that cascade in; the rank badge pops after its row lands.
import React from "react";
import { motion } from "motion/react";

import { cascade } from "../ui/motion";
import LeaderBoardUserCard from "./LeaderBoardUserCard";
import LeaderBoardRanking from "./LeaderBoardRanking";

const LeaderboardList = ({ items = [] }) => (
  <motion.ol className="flex flex-col gap-3" variants={cascade.container} initial="hidden" animate="show">
    {items.map((item, i) => (
      <motion.li
        key={`${item.rankOfUser ?? i}-${item.name}`}
        variants={cascade.item}
        whileHover={{ x: 4 }}
        className="flex items-center gap-1"
      >
        <div className="min-w-0 flex-1">
          <LeaderBoardUserCard item={item} />
        </div>
        <motion.div
          className="flex w-1/5 justify-end"
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 14, delay: 0.25 + Math.min(i, 12) * 0.05 }}
        >
          <LeaderBoardRanking item={item} />
        </motion.div>
      </motion.li>
    ))}
  </motion.ol>
);

export default LeaderboardList;
