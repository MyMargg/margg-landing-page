// useAutoFontSize, copied from student-web/src/hooks/index.js (the rest of that file is not needed here).
import { useLayoutEffect, useRef, useState } from "react";

/**
 * Hook that auto-scales font size to fit inside a container width.
 * @param {string|number} value - The text/number to render
 * @param {number} maxFontSize - Starting font size
 * @param {number} minFontSize - Minimum font size allowed
 */
export function useAutoFontSize(value, maxFontSize = 18, minFontSize = 10) {
  const ref = useRef(null);
  const [fontSize, setFontSize] = useState(maxFontSize);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    let size = maxFontSize;
    el.style.fontSize = size + "px";

    // shrink until text fits or until minFontSize
    while (el.scrollWidth > el.clientWidth && size > minFontSize) {
      size -= 1;
      el.style.fontSize = size + "px";
    }

    setFontSize(size);
  }, [value, maxFontSize, minFontSize]);

  return { ref, fontSize };
}
