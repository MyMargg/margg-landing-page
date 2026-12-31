import { useContent } from "@content/ContentContext";
import logo from "@assets/Margg.webp";
import { NewYear2027, NewYearMark } from "./newYear/NewYear";
import courses from "@content/courses.json";
import { Mail, MapPin, Phone, SOCIAL } from "./icons";

export default function Footer() {
  const footer = useContent("footer");
  const links = useContent("links");
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden bg-night px-4 pb-6 pt-20 sm:px-6">
      <div className="wrap grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-start gap-2.5">
            <NewYearMark dark span="30%" tipX="20.2%" tipY="2%"><img src={logo} alt="MARGG" width="160" height="47" loading="lazy" className="h-10 w-auto" /></NewYearMark>
            <NewYear2027 dark className="mt-[4.5px] [--ny-height:19px]" />
          </div>
          <p className="mt-4 max-w-xs text-violet-200/70">{footer.tagline}.</p>
          <ul className="mt-6 flex gap-2">
            {(footer.socialLinks ?? []).map((s) => {
              const I = SOCIAL[s.icon];
              return I ? (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.name}
                    className="grid size-11 place-items-center rounded-full border border-white/10 text-violet-200 transition-colors hover:border-violet-400 hover:text-white">
                    <I className="size-5" />
                  </a>
                </li>
              ) : null;
            })}
          </ul>
        </div>
        <nav aria-label="Footer">
          <p className="label text-violet-400">MARGG</p>
          <ul className="mt-4 space-y-3 text-violet-100/80">
            <li><a className="hover:text-white" href={links.webApp} target="_blank" rel="noopener">Web app</a></li>
            <li><a className="hover:text-white" href={links.betaRegister} target="_blank" rel="noopener">Student beta</a></li>
            <li><a className="hover:text-white" href="/#features">All features</a></li>
            <li><a className="hover:text-white" href="/#connect">Contact</a></li>
          </ul>
        </nav>
        <nav aria-label="Courses">
          <p className="label text-violet-400">Courses</p>
          <ul className="mt-4 space-y-3 text-violet-100/80">
            {Object.entries(courses).map(([slug, c]) => (
              <li key={slug}><a className="hover:text-white" href={`/${slug}`}>{c.heroTitle || c.title}</a></li>
            ))}
          </ul>
        </nav>
        <address className="not-italic">
          <p className="label text-violet-400">Contact</p>
          <ul className="mt-4 space-y-3 text-violet-100/80">
            <li className="flex items-center gap-3"><MapPin className="size-4 text-violet-400" />{footer.location}</li>
            <li><a className="flex items-center gap-3 hover:text-white" href={`tel:${String(footer.phone).replace(/\s/g, "")}`}><Phone className="size-4 text-violet-400" />{footer.phone}</a></li>
            <li><a className="flex items-center gap-3 hover:text-white" href={`mailto:${footer.email}`}><Mail className="size-4 text-violet-400" />{footer.email}</a></li>
          </ul>
        </address>
      </div>
      <p className="wrap mt-16 border-t border-white/10 pt-6 text-sm text-violet-300/60">© {year} {footer.companyName}. All rights reserved.</p>
      <p className="wrap pointer-events-none mt-10 select-none text-center text-[clamp(5rem,22vw,22rem)] font-black leading-[0.8] tracking-[-0.06em] text-transparent [-webkit-text-stroke:1px_rgba(176,149,227,0.18)]" aria-hidden="true">MARGG</p>
    </footer>
  );
}
