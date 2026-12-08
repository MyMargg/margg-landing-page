import { useEffect, useRef } from "react";
import { useContent } from "@content/ContentContext";
import { trackCta, useDevice } from "./platform";
import { ArrowRight, Close, Phone, Sparkle } from "./icons";

/** Native <dialog>: focus trap, Escape and backdrop come from the browser. */
export default function ComingSoonDialog({ open, onClose }) {
  const ref = useRef(null);
  const links = useContent("links");
  const nativeApp = useContent("nativeApp");
  const device = useDevice();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()} aria-labelledby="soon-title"
      className="m-auto w-[min(92vw,30rem)] rounded-[2rem] border border-white/10 bg-[#140827] p-0 text-violet-50 shadow-[var(--shadow-glow)] backdrop:bg-[rgba(9,2,21,0.7)] backdrop:backdrop-blur-sm">
      <div className="relative p-8 sm:p-10">
        <button type="button" onClick={onClose} className="absolute right-4 top-4 grid size-10 place-items-center rounded-full text-violet-200 hover:bg-white/10" aria-label="Close">
          <Close className="size-5" />
        </button>
        <span className="grid size-14 place-items-center rounded-2xl bg-violet-600 text-white"><Phone className="size-7" /></span>
        <h2 id="soon-title" className="mt-6 text-3xl font-black tracking-tight">Our apps are almost here.</h2>
        <p className="mt-3 text-violet-200/80">{nativeApp.message}</p>
        <div className="mt-8 flex flex-col gap-3">
          <a className="btn btn-primary" href={links.webApp} target="_blank" rel="noopener" onClick={() => trackCta("open_web_app", device)}>
            Open the web app <ArrowRight className="size-4" />
          </a>
          <a className="btn btn-ghost" href={links.betaRegister} target="_blank" rel="noopener" onClick={() => trackCta("beta_register", device)}>
            <Sparkle className="size-4" /> Join the student beta
          </a>
        </div>
      </div>
    </dialog>
  );
}
