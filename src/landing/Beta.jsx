import { useContent } from "@content/ContentContext";
import { trackCta, useDevice } from "./platform";
import { Reveal } from "./ui";
import { ArrowRight } from "./icons";

export default function Beta() {
  const beta = useContent("beta");
  const links = useContent("links");
  const device = useDevice();
  return (
    <section id="beta" className="section relative" aria-labelledby="beta-title">
      <Reveal className="wrap">
        <div className="relative isolate overflow-hidden rounded-[2.5rem] px-6 py-20 text-center sm:px-16 sm:py-28">
          <div className="absolute inset-0 -z-20 bg-[radial-gradient(120%_120%_at_50%_0%,#6a2ee0_0%,#3c0e90_40%,#1c0743_75%,#0c0319_100%)]" aria-hidden="true" />
          <div className="beta-rings absolute left-1/2 top-1/2 -z-10 size-[60rem] -translate-x-1/2 -translate-y-1/2" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => <span key={i} style={{ "--i": i }} />)}
          </div>
          <p className="label inline-flex items-center gap-2 text-violet-200"><span className="size-2 rounded-full bg-mint" /> {beta.label}</p>
          <h2 id="beta-title" className="display mx-auto mt-6 max-w-4xl text-[clamp(2.4rem,6.5vw,5.5rem)]">
            Be one of the <span className="text-aurora">first students</span> on MARGG.
          </h2>
          <p className="lede mx-auto mt-6 max-w-xl text-lg text-violet-100/80">{beta.message}</p>
          <a className="btn btn-light mt-10 !min-h-14 !px-8 !text-base" href={links.betaRegister} target="_blank" rel="noopener" onClick={() => trackCta("beta_register", device)}>
            Register for the student beta <ArrowRight className="size-4" />
          </a>
          <p className="mt-4 text-sm text-violet-200/60">Takes about a minute. We’ll email you about the next cohort.</p>
        </div>
      </Reveal>
    </section>
  );
}
