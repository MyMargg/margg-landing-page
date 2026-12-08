// Utility function for merging CSS classes.
// clsx resolves conditional/array/object class inputs into a single string;
// tailwind-merge then dedupes conflicting Tailwind utilities (e.g. a caller's
// `p-6` correctly overrides a primitive's default `p-4`) instead of just
// concatenating them.
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...classes) {
  return twMerge(clsx(classes));
}

export default cn;
