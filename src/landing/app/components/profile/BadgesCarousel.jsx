// libs
import React from "react";

// images
import Badge4 from "../../images/profile/badge-4.png";
import Badge5 from "../../images/profile/badge-5.png";

// shortcut: levels have no artwork in the API, so tiers map to local images; upgrade when levels get an image column.
export const tierIcon = (tier) => (tier === "GOLD" || tier === "PLATINUM" ? Badge4 : Badge5);
// "Bronze II": the API's levelName may already include the tier, so never append it twice.
export const levelLabel = (level) => {
  if (!level) return "";
  const name = String(level.levelName ?? "").trim();
  const tier = String(level.tierLevel ?? "").trim();
  return tier && !name.endsWith(` ${tier}`) ? `${name} ${tier}` : name;
};
const levelBadge = (level) => level && { title: levelLabel(level), iconImage: tierIcon(level.tier) };
// /rewards/achievements response -> [previous, current, next] for the carousel.
export const achievementLevels = (data) =>
  data ? [null, levelBadge(data.currentLevel), levelBadge(data.progressToNextLevel?.nextLevel)] : [];

// `levels` is [previous, current, next]; missing neighbours are left empty.
const BadgesCarousel = ({ levels = [] }) => {
  return (
    <div className="flex justify-center items-center h-full w-full">
      <div className="relative flex items-center justify-center h-full w-full left-1/2 transform -translate-x-1/2">
        {levels.map((badge, index) =>
          badge ? (
            <div
              key={badge.title}
              className="absolute flex items-center justify-center top-1/2 flex-col z-10 transform -translate-y-1/2 -translate-x-1/2"
              style={{
                width: index === 1 ? "104px" : "80px",
                left: `${50 + (index - 1) * 20}%`,
                zIndex: index === 1 ? 10 : 1,
              }}
            >
              <img
                src={badge.iconImage}
                alt={badge.title}
                className="aspect-square"
                style={{
                  height: index === 1 ? "104px" : "80px",
                  filter: index === 1 ? "none" : "blur(1px)",
                  opacity: index === 1 ? 1 : 0.3,
                }}
              />
              <span
                className="text-center font-bold text-base text-content mx-auto whitespace-nowrap"
                style={{ visibility: index === 1 ? "visible" : "hidden" }}
              >
                {badge.title}
              </span>
            </div>
          ) : null,
        )}
      </div>
    </div>
  );
};

export default BadgesCarousel;
