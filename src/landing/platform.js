// Device detection for the landing page. Browser-only: call from effects or event handlers.
import { useSyncExternalStore } from "react";

/** "ios" | "android" | "desktop". iPadOS reports itself as a Mac, so a touch Mac counts as iOS. */
export function detectDevice(ua = navigator.userAgent, touchPoints = navigator.maxTouchPoints) {
  if (/android/i.test(ua)) return "android";
  if (/iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && touchPoints > 1)) return "ios";
  return "desktop";
}

const noSubscribe = () => () => {};
/** SSR and hydration use "desktop"; React then re-renders with the real device, so markup never mismatches. */
export const useDevice = () => useSyncExternalStore(noSubscribe, () => detectDevice(), () => "desktop");

/** Store link for this device, or null while the native app is not live (config: nativeApp.status, links.*App). */
export function storeLink(device, links = {}, nativeApp = {}) {
  if (nativeApp.status !== "live") return null;
  return (device === "android" ? links.androidApp : device === "ios" ? links.iosApp : null) || null;
}

// shortcut: analytics removed with margg-observability (its private GitHub repo broke Vercel installs).
// Call sites stay so CTA tracking can come back by filling this in.
export function trackCta() {}
