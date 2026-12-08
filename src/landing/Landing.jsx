import { useEffect, useState } from "react";
import Nav from "./Nav";
import Hero from "./hero/Hero";
import Marquee from "./sections/Marquee";
import Story from "./story/Story";
import Index from "./sections/Index";
import Apps from "./Apps";
import Beta from "./Beta";
import Faq from "./sections/Faq";
import Connect from "./Connect";
import Footer from "./Footer";
import ComingSoonDialog from "./ComingSoonDialog";
import Intro from "./intro/Intro";
import DevIntroSwitch from "./intro/DevIntroSwitch";
import { rememberScroll, restoreScroll } from "./scrollMemory";

export default function Landing() {
  const [soon, setSoon] = useState(false);
  const openSoon = () => setSoon(true);
  useEffect(() => {
    restoreScroll();
    return rememberScroll();
  }, []);
  return (
    <>
      <div className="canvas" aria-hidden="true" />
      <Intro />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:font-bold focus:text-ink">
        Skip to content
      </a>
      <Nav />
      <main id="main">
        <Hero onGetApp={openSoon} />
        <Marquee />
        <Story />
        <Index />
        <Apps onComingSoon={openSoon} />
        <Beta />
        <Faq />
        <Connect />
      </main>
      <Footer />
      <ComingSoonDialog open={soon} onClose={() => setSoon(false)} />
      {import.meta.env.DEV && <DevIntroSwitch />}
    </>
  );
}
