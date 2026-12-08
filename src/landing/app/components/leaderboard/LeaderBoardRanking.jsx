// libs
import React from "react";

// hooks
import { useAutoFontSize } from "../../shims/hooks";

const LeaderBoardRanking = ({ item }) => {
  const { ref, fontSize } = useAutoFontSize(item.rankOfUser, 64, 20);

  return (
    <div className="flex gap-1 items-center h-15 w-full justify-end" ref={ref}>
      <div
        className=" font-black text-transparent bg-clip-text [-webkit-background-clip:text] text-end"
        style={{
          backgroundImage:
            item.rankOfUser < 4
              ? `linear-gradient(257.6deg, #D5AE28 19.36%, #F2DFA1 91.48%)`
              : item.currentUser
              ? `linear-gradient(257.6deg, #815FC4 19.36%, #D3C4EF 91.48%)`
              : `linear-gradient(257.6deg, rgba(129, 95, 196, 0.6) 19.36%, rgba(211, 196, 239, 0.6) 91.48%)`,
          fontSize: fontSize,
        }}
      >
        #{item.rankOfUser}
      </div>
    </div>
  );
};

export default LeaderBoardRanking;
