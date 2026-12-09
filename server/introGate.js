// The <head> script shared by the Node server (server.js) and the static export (scripts/export-static.mjs).
// Runs in <head> before first paint. Takes over scroll restoration (the page restores the reader's section itself,
// see src/landing/scrollMemory.js) and decides whether the cinematic intro plays:
//   INTRO_MODE=session (default) once per browser session · always · off
//   ?intro=1 or the dev switch (localStorage margg-intro-always=1) force it on reload.
// Never for reduced motion or crawlers.
export const INTRO_MODE = ["always", "off"].includes(process.env.INTRO_MODE) ? process.env.INTRO_MODE : "session";
export const INTRO_GATE = `try{history.scrollRestoration="manual";${INTRO_MODE === "off" ? "" : `var a=${INTRO_MODE === "always"}||localStorage.getItem("margg-intro-always")==="1"||/[?&]intro=1/.test(location.search);if((a||!sessionStorage.getItem("margg-intro"))&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&!/bot|crawl|spider|lighthouse|headless/i.test(navigator.userAgent))document.documentElement.classList.add("intro")`}}catch(e){}`;
