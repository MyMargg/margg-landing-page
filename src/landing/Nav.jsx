import { useEffect, useState } from "react";
import { useContent } from "@content/ContentContext";
import logo from "@assets/Margg.webp";
import { NewYear2027, NewYearMark } from "./newYear/NewYear";
import { trackCta, useDevice } from "./platform";
import { ArrowRight, Close } from "./icons";

const LINKS = [
  { href: "/#story", label: "Inside" },
  { href: "/#features", label: "Features" },
  { href: "/#apps", label: "Apps" },
  { href: "/#connect", label: "Contact" },
];

/** Floating pill nav. Firms up once you scroll; on phones the menu is a full-screen sheet. */
export default function Nav() {
  const links = useContent("links");
  const device = useDevice();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5">
      <nav aria-label="Main"
        className={`mx-auto flex h-14 max-w-5xl items-center justify-between rounded-full border pl-4 pr-2 transition-[background-color,border-color,box-shadow] duration-500 ${scrolled || open ? "border-white/12 bg-[rgba(12,4,26,0.82)] shadow-[0_20px_50px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl backdrop-saturate-150" : "border-transparent bg-transparent"}`}>
        <a href="/#top" className="flex items-start gap-2" aria-label="MARGG home">
          <NewYearMark dark span="30%" tipX="20.2%" tipY="2%"><img src={logo} alt="" width="110" height="33" className="h-7 w-auto" /></NewYearMark>
          <NewYear2027 dark className="mt-[3px] [--ny-height:13.5px]" />
        </a>

        <ul className="hidden items-center lg:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="rounded-full px-3.5 py-2 text-sm font-bold text-violet-100/70 transition-colors hover:bg-white/8 hover:text-white">{l.label}</a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1.5">
          <a href={links.webApp} target="_blank" rel="noopener" onClick={() => trackCta("open_web_app", device)}
            className="btn btn-light hidden min-h-10 px-4 text-sm sm:inline-flex">
            Open web app <ArrowRight className="size-3.5" />
          </a>
          <button type="button" className="grid size-10 place-items-center rounded-full text-white hover:bg-white/10 lg:hidden"
            aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((v) => !v)}>
            {open ? <Close className="size-5" /> : (
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M4 8h16M4 16h16" /></svg>
            )}
          </button>
        </div>
      </nav>

      <div id="mobile-menu" hidden={!open} className="mx-auto mt-2 max-h-[calc(100svh-6rem)] max-w-5xl overflow-y-auto rounded-[1.75rem] border border-white/10 bg-[rgba(12,4,26,0.95)] p-6 backdrop-blur-xl lg:hidden">
        <ul className="flex flex-col">
          {LINKS.map((l) => (
            <li key={l.href} className="border-b border-white/8 last:border-0">
              <a href={l.href} onClick={() => setOpen(false)} className="flex items-center justify-between py-4 text-2xl font-black tracking-tight text-white">
                {l.label} <ArrowRight className="size-5 text-violet-400" />
              </a>
            </li>
          ))}
        </ul>
        <a href={links.webApp} target="_blank" rel="noopener" onClick={() => trackCta("open_web_app", device)} className="btn btn-primary mt-6 w-full">
          Open the web app <ArrowRight className="size-4" />
        </a>
      </div>
    </header>
  );
}
