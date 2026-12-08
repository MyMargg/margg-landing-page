import { useContent } from "@content/ContentContext";
import { Reveal, SectionHead } from "../ui";

// Visible answers to the questions people search for. The same list feeds the FAQPage structured data
// (server/buildHead.js), so the page and the markup never disagree.
export default function Faq() {
  const faq = useContent("faq");
  if (!Array.isArray(faq) || !faq.length) return null;
  return (
    <section id="faq" className="section relative" aria-labelledby="faq-title">
      <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.4fr]">
        <SectionHead index="04" label="Questions" id="faq-title" title={<>Good questions. <span className="text-route">Straight answers.</span></>} />
        <Reveal as="div" className="divide-y divide-white/10 border-y border-white/10">
          {faq.map(({ q, a }) => (
            <details key={q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-black tracking-tight marker:hidden">
                <h3 className="text-lg font-black">{q}</h3>
                <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full border border-white/15 text-violet-300 transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 max-w-2xl leading-relaxed text-violet-200/80">{a}</p>
            </details>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
