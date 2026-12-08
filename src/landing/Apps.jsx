import { useContent } from "@content/ContentContext";
import nativeScreen from "@assets/figma/phone-screen-2.webp";
import { storeLink, trackCta, useDevice } from "./platform";
import { Panel, Reveal, SectionHead } from "./ui";
import { Android, Apple, ArrowRight, Globe } from "./icons";

const STORE = {
  ios: { icon: Apple, name: "App Store" },
  android: { icon: Android, name: "Google Play" },
};

/** One button per store for this device (both on desktop). Opens the store when live, the coming-soon dialog otherwise. */
export function NativeButtons({ onComingSoon }) {
  const links = useContent("links");
  const nativeApp = useContent("nativeApp");
  const device = useDevice();
  const targets = device === "desktop" ? ["ios", "android"] : [device];
  return (
    <div className="flex flex-wrap gap-3">
      {targets.map((os) => {
        const { icon: I, name } = STORE[os];
        const href = storeLink(os, links, nativeApp);
        const label = (
          <>
            <I className="size-5" />
            <span className="flex flex-col items-start leading-tight">
              <span className="text-[0.65rem] font-semibold opacity-60">{href ? "Download on" : "Coming soon to"}</span>
              <span>{name}</span>
            </span>
          </>
        );
        return href ? (
          <a key={os} className="btn btn-ghost !min-h-[3.4rem]" href={href} target="_blank" rel="noopener" onClick={() => trackCta("download_app", os)}>{label}</a>
        ) : (
          <button key={os} type="button" className="btn btn-ghost !min-h-[3.4rem]" onClick={() => { trackCta("native_notify", os); onComingSoon(); }}>{label}</button>
        );
      })}
    </div>
  );
}

export default function Apps({ onComingSoon }) {
  const links = useContent("links");
  const nativeApp = useContent("nativeApp");
  const device = useDevice();
  const live = nativeApp.status === "live";

  return (
    <section id="apps" className="section relative" aria-labelledby="apps-title">
      <div className="wrap">
        <SectionHead index="03" label="Web and native" id="apps-title" title={<>One MARGG. <span className="text-route">Every screen.</span></>} />

        <div className="mt-14 grid gap-4 lg:grid-cols-[1fr_1.15fr]">
          <Reveal>
            <Panel className="flex h-full flex-col p-8 sm:p-10">
              <span className="chip w-max !border-[rgba(147,213,180,0.3)] !bg-[rgba(0,144,76,0.16)] !text-mint"><span className="size-1.5 rounded-full bg-mint" /> Available now</span>
              <h3 className="mt-7 flex items-center gap-3 text-4xl font-black tracking-tight"><Globe className="size-9 text-violet-400" /> Web app</h3>
              <p className="mt-4 max-w-md text-lg leading-relaxed text-violet-200/70">The complete MARGG experience in any browser. Nothing to install, nothing to update.</p>
              <div className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 text-center sm:grid-cols-4">
                {[["Phone", "Bottom tabs"], ["Tablet", "Touch-first"], ["Laptop", "Full workspace"], ["4K", "Scales crisply"]].map(([k, v]) => (
                  <div key={k} className="bg-[#0f0522] px-3 py-4"><p className="font-black">{k}</p><p className="mt-0.5 text-xs text-violet-300/60">{v}</p></div>
                ))}
              </div>
              <div className="mt-auto pt-10">
                <a className="btn btn-primary !min-h-14 !px-7" href={links.webApp} target="_blank" rel="noopener" onClick={() => trackCta("open_web_app", device)}>
                  Open the web app <ArrowRight className="size-4" />
                </a>
              </div>
            </Panel>
          </Reveal>

          <Reveal delay={100}>
            <Panel className="relative grid h-full overflow-hidden p-8 sm:grid-cols-[1fr_auto] sm:gap-8 sm:p-10">
              <div className="pointer-events-none absolute -right-20 -top-20 size-80 rounded-full bg-violet-600/30 blur-3xl" aria-hidden="true" />
              <div className="relative flex flex-col">
                <span className={`chip w-max ${live ? "!bg-[rgba(0,144,76,0.16)] !text-mint" : "!border-[rgba(255,138,61,0.3)] !bg-[rgba(255,138,61,0.14)] !text-[#ffc29a]"}`}>
                  <span className={`size-1.5 rounded-full ${live ? "bg-mint" : "bg-[#ffc29a]"}`} /> {live ? "Available now" : "Coming soon"}
                </span>
                <h3 className="mt-7 flex items-center gap-3 text-4xl font-black tracking-tight">
                  <span className="flex gap-1.5 text-violet-400"><Apple className="size-8" /><Android className="size-8" /></span> Native app
                </h3>
                <p className="mt-4 max-w-sm text-lg leading-relaxed text-violet-200/70">{nativeApp.message}</p>
                <div className="mt-auto pt-10"><NativeButtons onComingSoon={onComingSoon} /></div>
              </div>
              <div className="relative mx-auto mt-10 w-[min(60vw,240px)] sm:mt-0" aria-hidden="true">
                <img src={nativeScreen} alt="" width="1113" height="2340" loading="lazy" decoding="async"
                  className="w-full -rotate-3 drop-shadow-[0_40px_60px_rgba(80,19,192,0.5)] transition-transform duration-700 ease-[var(--ease-out-expo)] hover:rotate-0" />
                {!live && <span className="absolute left-1/2 top-[44%] -translate-x-1/2 -rotate-6 whitespace-nowrap rounded-full bg-white px-4 py-2 text-sm font-black text-ink shadow-xl">In development</span>}
              </div>
            </Panel>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
