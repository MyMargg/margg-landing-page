import { Fragment, useEffect, useRef, useState } from "react";
import { useContent } from "@content/ContentContext";
import { prefersReducedMotion } from "../motion";
import { trackCta, useDevice } from "../platform";
import { ArrowRight, Check, Flame, Sparkle, Trophy, Unlock } from "../icons";
import "./hero.css";

// Real moments from the student app, floating at different depths.
const MOMENTS = [
  { icon: Flame, tone: "flame", title: "12-day streak", sub: "Done for today", pos: "left-[6%] top-[24%]", depth: 18 },
  { icon: Unlock, tone: "violet", title: "Week 4 unlocked", sub: "Released by your college", pos: "right-[6%] top-[20%]", depth: 28 },
  { icon: Check, tone: "mint", title: "12/12 tests passed", sub: "Python · 48 ms", pos: "left-[9%] bottom-[18%]", depth: 32 },
  { icon: Trophy, tone: "gold", title: "Problem Solver", sub: "Badge unlocked · +50 XP", pos: "right-[8%] bottom-[22%]", depth: 22 },
];
const HEADLINE = ["Curated", "routes", "for", "curious", "minds."];

export default function Hero({ onGetApp }) {
  const root = useRef(null);
  const canvas = useRef(null);
  const [sceneOn, setSceneOn] = useState(false);
  const links = useContent("links");
  const beta = useContent("beta");
  const device = useDevice();

  // WebGL after first paint; the CSS aurora is the design until then (and without WebGL).
  useEffect(() => {
    let api, cancelled = false, raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const h = root.current?.offsetHeight || 1;
        const p = Math.min(1, Math.max(0, window.scrollY / h));
        root.current?.style.setProperty("--p", p.toFixed(3));
        api?.setScroll(p);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    const idle = window.requestIdleCallback ?? ((cb) => setTimeout(cb, 150));
    // Behind the intro the scene would only compete for the GPU: start it when the intro ends.
    let id;
    const start = () => { id = idle(mount); };
    const mount = () =>
      import("./routesScene").then(({ mountRoutesScene }) => {
        if (cancelled || !canvas.current) return;
        try {
          api = mountRoutesScene(canvas.current, { reducedMotion: prefersReducedMotion(), small: window.innerWidth < 768 });
          setSceneOn(true);
          onScroll();
        } catch { /* no WebGL: the CSS background stands */ }
      });
    const playingIntro = document.documentElement.classList.contains("intro");
    if (playingIntro) window.addEventListener("margg:intro-done", start, { once: true });
    else start();
    return () => {
      cancelled = true;
      window.cancelIdleCallback?.(id);
      window.removeEventListener("margg:intro-done", start);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
      api?.dispose();
    };
  }, []);

  const onPointer = (e) => {
    const el = root.current;
    el.style.setProperty("--px", (e.clientX / window.innerWidth - 0.5).toFixed(3));
    el.style.setProperty("--py", (e.clientY / window.innerHeight - 0.5).toFixed(3));
  };

  return (
    <section id="top" ref={root} onPointerMove={onPointer} className="hero relative isolate flex min-h-svh items-center justify-center overflow-hidden" aria-labelledby="hero-title">
      <div className="hero-aurora" aria-hidden="true" />
      <canvas ref={canvas} className={`hero-canvas ${sceneOn ? "is-on" : ""}`} aria-hidden="true" />
      <div className="hero-fade" aria-hidden="true" />

      <div className="hero-moments pointer-events-none absolute inset-0 hidden lg:block" aria-hidden="true">
        {MOMENTS.map(({ icon: I, tone, title, sub, pos, depth }, i) => (
          <div key={title} className={`moment absolute ${pos}`} style={{ "--depth": depth, "--i": i }}>
            <div className="panel flex items-center gap-3 rounded-2xl py-3 pl-3 pr-5">
              <span className={`moment-icon tone-${tone}`}><I className="size-5" /></span>
              <span>
                <span className="block text-sm font-black text-white">{title}</span>
                <span className="block text-xs text-violet-200/60">{sub}</span>
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="hero-content relative z-10 mx-auto max-w-5xl px-5 pb-20 pt-[calc(var(--nav-h)+3rem)] text-center">
        <a href="#beta" className="rise chip mx-auto !py-1.5 hover:bg-violet-600/40" style={{ "--d": "0ms" }}>
          <span className="beta-dot" aria-hidden="true" /> {beta.label} <ArrowRight className="size-3.5 opacity-60" />
        </a>

        <h1 id="hero-title" className="display mt-8 text-[clamp(3rem,8.6vw,8rem)]">
          {HEADLINE.map((w, i) => (
            <Fragment key={w}>
              <span className="word-mask">
                <span className={`word ${i >= 3 ? "text-route" : ""}`} style={{ "--d": `${120 + i * 70}ms` }}>{w}</span>
              </span>
              {i < HEADLINE.length - 1 && " "}
            </Fragment>
          ))}
        </h1>

        <p className="lede rise mx-auto mt-8 max-w-2xl text-[clamp(1.05rem,1.6vw,1.35rem)] leading-relaxed text-violet-100/75" style={{ "--d": "520ms" }}>
          The learning platform that turns college into a route you can follow. Career roadmaps, weekly modules,
          real coding practice, AI mock interviews and the streaks that keep you going.
        </p>

        <div className="rise mt-10 flex flex-wrap items-center justify-center gap-3" style={{ "--d": "620ms" }}>
          <a className="btn btn-primary !min-h-14 !px-7 !text-base" href={links.webApp} target="_blank" rel="noopener" onClick={() => trackCta("open_web_app", device)}>
            Open the web app <ArrowRight className="size-4" />
          </a>
          <a className="btn btn-ghost !min-h-14 !px-7 !text-base" href={links.betaRegister} target="_blank" rel="noopener" onClick={() => trackCta("beta_register", device)}>
            <Sparkle className="size-4" /> Join the student beta
          </a>
        </div>

        <button type="button" onClick={onGetApp} className="rise mt-7 text-sm text-violet-300/70 underline-offset-4 transition-colors hover:text-white hover:underline" style={{ "--d": "720ms" }}>
          iOS and Android apps are on the way →
        </button>
      </div>

      <a href="#story" className="scroll-cue" aria-label="Scroll to see how MARGG works"><span /></a>
    </section>
  );
}
