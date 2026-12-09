// Cinematic cold open (≈5.5 s), cut like a trailer: three camera setups on one light field joined by hard cuts,
// light-wipe title cards, a flash into the MARGG mark with a specular sweep, then a push through into the page.
// The head gate (server.js INTRO_GATE) decides before first paint by adding html.intro.
import { useEffect, useRef, useState } from "react";
import symbol from "@assets/margg-symbol.png";
import "./intro.css";
import { createIntroScore, setSoundMuted, soundMuted } from "./introSound";

const CARDS = ["Every campus.", "Every student.", "One route."];
const WORD = "MARGG".split("");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// Clicks and the Skip button go through the same path as any key press.
const skipIntro = () => window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));

export default function Intro() {
  const root = useRef(null);
  const canvas = useRef(null);
  const [gone, setGone] = useState(false);
  // idle (no control yet) | blocked (browser needs a tap first) | on | off (muted by the visitor)
  const [sound, setSound] = useState("idle");
  const toggleSound = useRef(() => {});

  useEffect(() => {
    const html = document.documentElement;
    let scene, tl, restoreLag, score = null, played = false, ended = false, cancelled = false;
    const finish = (fast) => {
      if (ended) return;
      ended = true;
      try { sessionStorage.setItem("margg-intro", "1"); } catch { /* private mode */ }
      const el = root.current;
      const close = () => {
        html.classList.remove("intro");
        restoreLag?.();
        window.dispatchEvent(new Event("margg:intro-done")); // the hero replays its entrance
        scene?.dispose();
        setGone(true);
      };
      if (fast && el) {
        score?.stop(0.35);
        tl?.kill();
        el.style.transition = "opacity .35s ease";
        el.style.opacity = "0";
        setTimeout(close, 360);
      } else close();
    };
    if (!html.classList.contains("intro")) { Promise.resolve().then(() => setGone(true)); return undefined; }

    const skip = () => finish(true);
    const onKey = (e) => { if (!["Shift", "Control", "Alt", "Meta"].includes(e.key)) skip(); };
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", skip, { passive: true });
    window.addEventListener("touchmove", skip, { passive: true });

    // The 3D light field is optional: if it can't load fast, the cut runs on the DOM layers alone.
    Promise.all([
      import("gsap").then((m) => m.gsap),
      Promise.race([import("./introScene").then((m) => m.mountIntroScene).catch(() => null), wait(1200).then(() => null)]),
    ]).then(([gsap, mount]) => {
      if (cancelled || ended || !root.current) return; // StrictMode runs effects twice in dev: only one timeline
      try { if (mount) scene = mount(canvas.current, { count: window.innerWidth < 768 ? 900 : 1500 }); } catch { scene = null; }
      gsap.ticker.lagSmoothing(0); // keep wall-clock time: on a slow device drop frames, never stretch the intro
      restoreLag = () => gsap.ticker.lagSmoothing(500, 33); // GSAP's default, for the page's scroll motion
      const q = (sel) => root.current.querySelectorAll(sel);
      const cam = scene?.state ?? {};
      const cards = q(".intro-card");
      const glints = q(".intro-glint");
      tl = gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: () => finish(false) });

      // Sound: the score is scheduled on the timeline's clock. Browsers usually keep audio locked until a tap,
      // so the Sound button unlocks it and the score joins at the current frame.
      const startScore = () => {
        if (played || ended || !score) return;
        played = true;
        score.play(tl.time());
        setSound("on");
      };
      const arm = () => {
        const s = (score = createIntroScore());
        if (!s) return;
        s.ctx.addEventListener("statechange", () => { if (s === score && s.ctx.state === "running") startScore(); });
        if (s.ctx.state === "running") startScore(); else setSound("blocked");
      };
      toggleSound.current = () => {
        if (ended) return;
        if (played) { score.stop(0.25); score = null; played = false; setSoundMuted(true); setSound("off"); return; }
        setSoundMuted(false);
        if (!score) arm();
        score?.ctx.resume().catch(() => {});
      };
      if (soundMuted()) setSound("off"); else arm();

      // A title card: a light glint travels across and wipes the words in; out the same way.
      const card = (i, at, hold) => {
        tl.set(cards[i], { autoAlpha: 1, clipPath: "inset(0 100% 0 0)" }, at)
          .to(cards[i], { clipPath: "inset(0 0% 0 0)", duration: 0.42, ease: "power4.inOut" }, at)
          .fromTo(glints[i], { x: "-42vw", autoAlpha: 1 }, { x: "42vw", duration: 0.42, ease: "power4.inOut", immediateRender: false }, at)
          .set(glints[i], { autoAlpha: 0 }, at + 0.43)
          .fromTo(cards[i], { scale: i === 2 ? 1.35 : 1.06 }, { scale: 1, duration: hold, ease: "power2.out", immediateRender: false }, at)
          .to(cards[i], { clipPath: "inset(0 0% 0 100%)", duration: 0.18, ease: "power3.in" }, at + hold - 0.18)
          .set(cards[i], { autoAlpha: 0 }, at + hold);
      };
      // A hard cut: one frame of white, and the camera is somewhere else.
      const cut = (at, setup) => {
        tl.set(cam, setup, at)
          .fromTo(q(".intro-dip"), { opacity: 0.55 }, { opacity: 0, duration: 0.12, ease: "none", immediateRender: false }, at);
      };

      // 0.0 — shutter opens from black into the letterbox
      tl.fromTo(q(".intro-bar"), { scaleY: 4.6 }, { scaleY: 1, duration: 0.7, ease: "expo.inOut" }, 0);

      // Shot A 0.2–1.25 — side-on tracking: streaks whip past like trackside lights
      tl.set(cam, { yaw: Math.PI / 2, pitch: 0.04, roll: 0, shake: 0.8, speed: 8 }, 0)
        .to(cam, { opacity: 1, duration: 0.3, ease: "none" }, 0.15)
        .to(cam, { speed: 34, duration: 1.05, ease: "power2.in" }, 0.2);
      card(0, 0.42, 0.8);

      // Shot B 1.25–2.2 — low three-quarter Dutch angle, lens punches in
      cut(1.25, { yaw: -0.65, pitch: 0.2, roll: -0.24, fov: 16, shake: 0.5, speed: 42 });
      tl.to(cam, { fov: 0, roll: -0.16, duration: 0.95, ease: "expo.out" }, 1.25);
      card(1, 1.36, 0.8);

      // Shot C 2.2–3.05 — head-on warp, dolly zoom, everything converges
      cut(2.2, { yaw: 0, pitch: 0, roll: 0, fov: -8, shake: 0.25, speed: 50 });
      tl.to(cam, { speed: 70, converge: 1, roll: 0.12, fov: 22, duration: 0.85, ease: "power2.in" }, 2.2);
      card(2, 2.3, 0.72);

      // 3.05 — flash, anamorphic flare, the mark slams in; a specular sweep; wordmark, tagline, "now in beta"
      tl.fromTo(q(".intro-flash"), { opacity: 0 }, { opacity: 1, duration: 0.06, ease: "none" }, 3.02)
        .to(q(".intro-flash"), { opacity: 0, duration: 0.6, ease: "power2.out" }, 3.08)
        .to(cam, { opacity: 0, speed: 2, duration: 0.35 }, 3.05)
        .fromTo(q(".intro-flare"), { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: 0.5, ease: "expo.out" }, 3.04)
        .to(q(".intro-flare"), { opacity: 0, duration: 0.9 }, 3.4)
        .fromTo(q(".intro-mark"), { scale: 2, autoAlpha: 0, filter: "blur(16px)" }, { scale: 1, autoAlpha: 1, filter: "blur(0px)", duration: 0.65, ease: "expo.out" }, 3.06)
        .fromTo(q(".intro-split-r"), { x: -20, opacity: 0.9 }, { x: 0, opacity: 0, duration: 0.6, ease: "expo.out" }, 3.08)
        .fromTo(q(".intro-split-b"), { x: 20, opacity: 0.9 }, { x: 0, opacity: 0, duration: 0.6, ease: "expo.out" }, 3.08)
        .fromTo(q(".intro-shine"), { backgroundPositionX: "120%" }, { backgroundPositionX: "-20%", duration: 0.8, ease: "power2.inOut" }, 3.4)
        .fromTo(q(".intro-letter"), { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, stagger: 0.06, duration: 0.6, ease: "expo.out" }, 3.35)
        .fromTo(q(".intro-word"), { letterSpacing: "1.1em" }, { letterSpacing: "0.32em", duration: 1.1, ease: "expo.out" }, 3.35)
        .fromTo(q(".intro-tag"), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 3.85)
        .fromTo(q(".intro-beta"), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 4.1);

      // 4.55 — push through the mark into the page; letterbox opens
      tl.to(q(".intro-title"), { scale: 6, autoAlpha: 0, filter: "blur(12px)", duration: 0.9, ease: "power3.in" }, 4.55)
        .to(q(".intro-bar"), { scaleY: 0, duration: 0.8, ease: "power3.inOut" }, 4.6)
        .to(root.current, { autoAlpha: 0, duration: 0.5, ease: "power2.inOut" }, 5.0);
    });

    return () => {
      cancelled = true;
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", skip);
      window.removeEventListener("touchmove", skip);
      tl?.kill();
      score?.stop(0.1);
      scene?.dispose();
      restoreLag?.();
    };
  }, []);

  if (gone) return null;
  return (
    // Sound is on by default; if the browser held it back, the first tap anywhere starts it instead of skipping.
    <div ref={root} className="intro-overlay" onClick={() => (sound === "blocked" ? toggleSound.current() : skipIntro())}>
      <canvas ref={canvas} className="intro-canvas" aria-hidden="true" />
      <div className="intro-vignette" aria-hidden="true" />
      <div className="intro-cards" aria-hidden="true">
        {CARDS.map((c, i) => (
          <div key={c} className="intro-card-slot">
            <p className={`intro-card ${i === 2 ? "is-final" : ""}`}>{c}</p>
            <span className="intro-glint" />
          </div>
        ))}
      </div>
      <div className="intro-dip" aria-hidden="true" />
      <div className="intro-flash" aria-hidden="true" />
      <div className="intro-flare" aria-hidden="true" />
      <div className="intro-title" aria-hidden="true">
        <div className="intro-mark">
          <img src={symbol} alt="" className="intro-split intro-split-r" />
          <img src={symbol} alt="" className="intro-split intro-split-b" />
          <img src={symbol} alt="" width="360" height="360" className="intro-symbol" />
          <span className="intro-shine" style={{ WebkitMaskImage: `url(${symbol})`, maskImage: `url(${symbol})` }} />
        </div>
        <p className="intro-word">{WORD.map((l, i) => <span key={i} className="intro-letter">{l}</span>)}</p>
        <p className="intro-tag">Curated routes for curious minds.</p>
        <p className="intro-beta"><span /> Now in beta</p>
      </div>
      <div className="intro-bar intro-bar-top" aria-hidden="true" />
      <div className="intro-bar intro-bar-bottom" aria-hidden="true" />
      <div className="intro-grain" aria-hidden="true" />
      {sound !== "idle" && (
        <button
          type="button"
          className={`intro-sound ${sound === "on" ? "is-on" : ""}`}
          // Its own clicks and keys must not reach the overlay's "any input skips" handlers.
          onClick={(e) => { e.stopPropagation(); toggleSound.current(); }}
          onKeyDown={(e) => e.stopPropagation()}
        >
          <span className="intro-eq" aria-hidden="true"><i /><i /><i /></span>
          {sound === "on" ? "Mute" : sound === "blocked" ? "Tap for sound" : "Play sound"}
        </button>
      )}
      <button type="button" className="intro-skip" onClick={skipIntro}>Skip intro</button>
    </div>
  );
}
