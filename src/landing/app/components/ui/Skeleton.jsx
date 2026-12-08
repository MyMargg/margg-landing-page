import React from "react";

// Shimmering placeholder blocks shown while data loads (instead of text or empty states that flash).
export const Skeleton = ({ className = "", dark = false }) => (
  <div className={`animate-pulse rounded-2xl ${dark ? "bg-white/10" : "bg-primary-shade50"} ${className}`} />
);

export const SkeletonRows = ({ rows = 3, className = "h-16", dark = false, label = "Loading" }) => (
  <div role="status" aria-label={label} className="flex flex-col gap-3">
    {Array.from({ length: rows }, (_, i) => <Skeleton key={i} className={className} dark={dark} />)}
  </div>
);
