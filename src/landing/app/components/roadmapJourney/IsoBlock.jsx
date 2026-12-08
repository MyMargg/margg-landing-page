import React from "react";

// Figma "course block" (node 8202:34187 / 8202:34114) as SVG so it has no baked background and stays sharp.
const COLORS = {
  open: { top: "#eee7f9", side: "#b095e3", tileFrom: "#5013c0", tileTo: "#b095e3" },
  locked: { top: "#766595", side: "#412673", tileFrom: "rgba(48,11,115,0.7)", tileTo: "rgba(28,7,67,0.7)" },
};
const TILES = [[34, 14.25], [42.5, 19], [25.5, 19], [34, 23.75]];
const tile = ([x, y]) => `${x},${y - 3.6} ${x + 6.5},${y} ${x},${y + 3.6} ${x - 6.5},${y}`;

const IsoBlock = ({ locked = false, className = "" }) => {
  const c = locked ? COLORS.locked : COLORS.open;
  const id = locked ? "iso-tile-locked" : "iso-tile-open";
  return (
    <svg viewBox="-1 -1 70 55" width="68" height="53" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.tileFrom} />
          <stop offset="1" stopColor={c.tileTo} />
        </linearGradient>
      </defs>
      <g strokeLinejoin="round" strokeWidth="1.6">
        <polygon points="0,19 34,38 34,52 0,33" fill={c.side} stroke={c.side} />
        <polygon points="34,38 68,19 68,33 34,52" fill={c.side} stroke={c.side} />
        <polygon points="34,0 68,19 34,38 0,19" fill={c.top} stroke={c.top} />
      </g>
      {TILES.map((t) => <polygon key={t.join()} points={tile(t)} fill={`url(#${id})`} />)}
    </svg>
  );
};

export default IsoBlock;
