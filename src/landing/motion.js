// Scroll-driven motion with GSAP, loaded lazily on the client. Static layout is the default (SSR, reduced motion).
import { useEffect } from "react";

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let gsapReady;
const loadGsap = () =>
  (gsapReady ??= Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ gsap }, { ScrollTrigger }]) => {
    gsap.registerPlugin(ScrollTrigger);
    return { gsap, ScrollTrigger };
  }));

/** Runs setup({ gsap, ScrollTrigger, el }) inside a gsap.context scoped to ref; reverted on unmount. */
export function useScrollMotion(ref, setup, deps = []) {
  useEffect(() => {
    if (!ref.current || prefersReducedMotion()) return;
    let ctx, cancelled = false;
    loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled || !ref.current) return;
      ctx = gsap.context(() => setup({ gsap, ScrollTrigger, el: ref.current }), ref.current);
    });
    return () => { cancelled = true; ctx?.revert(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
