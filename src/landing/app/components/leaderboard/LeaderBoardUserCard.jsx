import React from "react";

import { avatarSrc } from "../ui/avatars";

// Top 3 share the gold of their rank numbers; the signed-in student is marked "You".
const GOLD = {
  border: "1px solid #d5ae28",
  bg: "linear-gradient(88deg, #fffbea 0%, #f7e8b0 100%)",
};
const BASE = {
  border: "1px solid #300B7366",
  bg: "linear-gradient(90.51deg, rgba(255,255,255,0.6) 16.48%, rgba(229,220,246,0.6) 99.57%)",
};

const LeaderBoardUserCard = ({ item }) => {
  const top3 = Number(item.rankOfUser) < 4;
  const me = Boolean(item.currentUser);
  const style = top3 ? GOLD : BASE;

  return (
    <div className="flex h-15 items-center gap-1">
      <div
        className={`flex-1 rounded-4xl p-1 text-lg text-neutral-shade600 ${me ? "ring-2 ring-primary-shade600 ring-offset-2" : ""}`}
        style={{ border: style.border, boxShadow: "0px -3px 4px 0px #EEE7F94D inset" }}
      >
        <div className="flex items-center justify-between rounded-4xl p-3" style={{ background: style.bg }}>
          <div className={`flex min-w-0 items-center gap-3 ${me ? "font-black text-content" : "font-bold"}`}>
            <img
              src={item.icon || avatarSrc(item.gender, "round")}
              alt=""
              className="h-8 w-8 rounded-full object-cover shadow-md"
              style={{ boxShadow: "-2px 1px 0px 0px var(--color-primary-shade900)" }}
            />
            <span className="truncate">{item.name}</span>
            {me && (
              <span className="shrink-0 rounded-full bg-primary-shade600 px-2 py-0.5 text-xs font-black text-white">You</span>
            )}
          </div>
          <div className={top3 ? "font-black text-[#8a6a00]" : "font-bold"}>{item.totalXP}</div>
        </div>
      </div>
    </div>
  );
};

export default LeaderBoardUserCard;
