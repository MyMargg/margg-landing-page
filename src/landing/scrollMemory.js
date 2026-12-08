// Refresh keeps the reader where they were. The head script turns off the browser's own restoration (it fires
// before fonts, reveals and the intro settle, so the page jumped down and back up); this saves the section in view
// plus the offset into it, and returns there once layout is stable. A #hash in the URL always wins.
const KEY = "margg-scroll";

function sectionAt(y) {
  const sections = [...document.querySelectorAll("main section[id]")];
  let current = null;
  for (const s of sections) if (s.offsetTop <= y + 1) current = s;
  return current;
}

export function rememberScroll() {
  const save = () => {
    try {
      const y = window.scrollY;
      const s = sectionAt(y);
      sessionStorage.setItem(KEY, JSON.stringify({ path: location.pathname, id: s?.id ?? null, offset: s ? y - s.offsetTop : y }));
    } catch { /* storage unavailable */ }
  };
  const onHide = () => document.visibilityState === "hidden" && save();
  window.addEventListener("pagehide", save);
  document.addEventListener("visibilitychange", onHide);
  return () => { window.removeEventListener("pagehide", save); document.removeEventListener("visibilitychange", onHide); };
}

export async function restoreScroll() {
  let saved;
  try { saved = JSON.parse(sessionStorage.getItem(KEY) || "null"); } catch { saved = null; }
  if (location.hash) {
    // Same-page anchors after hydration: scroll to the target once layout is final.
    await document.fonts?.ready;
    document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant", block: "start" });
    return;
  }
  if (!saved || saved.path !== location.pathname) return;
  await document.fonts?.ready;
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const base = saved.id ? document.getElementById(saved.id)?.offsetTop ?? 0 : 0;
  window.scrollTo({ top: base + saved.offset, behavior: "instant" });
}
