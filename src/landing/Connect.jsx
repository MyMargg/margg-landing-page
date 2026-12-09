import { useId, useState } from "react";
import { useContent } from "@content/ContentContext";
import { buildEnquiry, coreBaseUrl, ORG_TYPES, submitEnquiry } from "./enquiries";
import { submitWithoutBackend } from "./fallbackSubmit";
import { trackCta, useDevice } from "./platform";
import { ArrowRight, Building, Check, GradCap, Pen, Sparkle } from "./icons";
import { SectionHead } from "./ui";

const AUDIENCES = [
  { kind: "student", icon: GradCap, title: "I’m a student", pitch: "Tell us about yourself and we’ll reach out about joining MARGG." },
  { kind: "tutor", icon: Pen, title: "I’m a tutor", pitch: "Teach on MARGG and reach students across colleges. Tell us what you teach." },
  { kind: "organisation", icon: Building, title: "College or university", pitch: "Bring MARGG to your campus with weekly modules, progress tracking and placement prep." },
];

const YEARS = ["1st year", "2nd year", "3rd year", "4th year", "Graduate"];

const FIELDS = {
  student: [
    { name: "firstName", label: "First name", autoComplete: "given-name", required: true, half: true },
    { name: "lastName", label: "Last name", autoComplete: "family-name", required: true, half: true },
    { name: "email", label: "Email", type: "email", autoComplete: "email", required: true, half: true },
    { name: "phone", label: "Phone", type: "tel", autoComplete: "tel", inputMode: "tel", half: true },
    { name: "collegeName", label: "College", autoComplete: "organization", half: true },
    { name: "branch", label: "Branch", placeholder: "e.g. CSE, ECE", half: true },
    { name: "year", label: "Year", options: YEARS.map((y) => ({ value: y, label: y })) },
    { name: "query", label: "Anything you’d like to ask?", textarea: true },
  ],
  tutor: [
    { name: "fullName", label: "Full name", autoComplete: "name", required: true },
    { name: "email", label: "Email", type: "email", autoComplete: "email", required: true, half: true },
    { name: "phone", label: "Phone", type: "tel", autoComplete: "tel", inputMode: "tel", half: true },
    { name: "topics", label: "What do you teach?", placeholder: "e.g. React, Data structures, System design", textarea: true },
  ],
  organisation: [
    { name: "organisationType", label: "We are a", options: ORG_TYPES, half: true },
    { name: "organisationName", label: "Institution name", autoComplete: "organization", required: true, half: true },
    { name: "email", label: "Work email", type: "email", autoComplete: "email", required: true, half: true },
    { name: "phone", label: "Phone", type: "tel", autoComplete: "tel", inputMode: "tel", half: true },
    { name: "numberOfStudents", label: "Number of students", inputMode: "numeric", placeholder: "e.g. 1200" },
  ],
};

function Field({ f, value, error, onChange, idBase }) {
  const id = `${idBase}-${f.name}`;
  const common = {
    id, name: f.name, value: value ?? "", onChange: (e) => onChange(f.name, e.target.value),
    "aria-invalid": error ? "true" : undefined, "aria-describedby": error ? `${id}-err` : undefined,
    className: "w-full rounded-2xl border border-violet-200 bg-white px-4 py-3.5 text-[1rem] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-ink-soft/70 focus:border-violet-600 focus:shadow-[0_0_0_4px_rgba(80,19,192,0.12)] aria-[invalid=true]:border-error",
  };
  return (
    <div className={f.half ? "sm:col-span-1" : "sm:col-span-2"}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold text-ink">
        {f.label} {f.required ? <span className="text-violet-600" aria-hidden="true">*</span> : <span className="font-semibold text-ink-soft">(optional)</span>}
      </label>
      {f.options ? (
        <select {...common}>
          <option value="">Choose…</option>
          {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      ) : f.textarea ? (
        <textarea {...common} rows={3} maxLength={1000} placeholder={f.placeholder} />
      ) : (
        <input {...common} type={f.type ?? "text"} autoComplete={f.autoComplete} inputMode={f.inputMode} placeholder={f.placeholder}
          required={f.required} maxLength={f.type === "email" ? 254 : 120} />
      )}
      {error && <p id={`${id}-err`} className="mt-1.5 text-sm font-semibold text-error">{error}</p>}
    </div>
  );
}

export default function Connect() {
  const api = useContent("api");
  const links = useContent("links");
  const device = useDevice();
  const idBase = useId();
  const [kind, setKind] = useState("student");
  const [forms, setForms] = useState({ student: {}, tutor: {}, organisation: {} });
  const [errors, setErrors] = useState({});
  const [state, setState] = useState({ status: "idle" }); // idle | sending | done | duplicate | error

  const form = forms[kind];
  const set = (name, value) => {
    setForms((all) => ({ ...all, [kind]: { ...all[kind], [name]: value } }));
    if (errors[name]) setErrors((all) => { const next = { ...all }; delete next[name]; return next; });
  };
  const choose = (k) => {
    setKind(k); setErrors({}); setState({ status: "idle" });
    trackCta("contact_open", device);
  };

  async function onSubmit(e) {
    e.preventDefault();
    if (state.status === "sending") return;
    // Bots fill every field; people never see this one.
    if (e.currentTarget.elements.website?.value) { setState({ status: "done", email: "" }); return; }
    const { body, errors: found } = buildEnquiry(kind, form);
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(`${idBase}-${Object.keys(found)[0]}`)?.focus();
      return;
    }
    setState({ status: "sending" });
    try {
      // content.json → api.submissionMode: "api" (service-core) or "emailjs" (Google Sheet + EmailJS, no backend).
      const result = api.submissionMode === "api"
        ? await submitEnquiry(coreBaseUrl(api.baseUrl), api.endpoints[kind], body)
        : await submitWithoutBackend(api, kind, body);
      setState({ status: result === "created" ? "done" : "duplicate", email: body.email });
    } catch (err) {
      setState({ status: "error", message: err.message });
    }
  }

  const finished = state.status === "done" || state.status === "duplicate";
  const audience = AUDIENCES.find((a) => a.kind === kind);

  return (
    <section id="connect" className="section relative rounded-t-[2.5rem] bg-violet-50 text-ink" aria-labelledby="connect-title">
      <div className="wrap">
        <SectionHead index="05" label="Connect with us" id="connect-title" light
          title={<>Let’s find <span className="text-violet-600">your route.</span></>}>
          Student, tutor or college: tell us who you are. Our team reads every message and replies by email.
        </SectionHead>

        <div role="tablist" aria-label="Who are you?" className="mt-12 grid gap-3 sm:grid-cols-3">
          {AUDIENCES.map(({ kind: k, icon: I, title }) => {
            const active = k === kind;
            return (
              <button key={k} type="button" role="tab" id={`${idBase}-tab-${k}`} aria-selected={active} aria-controls={`${idBase}-panel`}
                tabIndex={active ? 0 : -1} onClick={() => choose(k)}
                onKeyDown={(e) => {
                  const i = AUDIENCES.findIndex((a) => a.kind === kind);
                  const next = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : null;
                  if (next === null) return;
                  const k2 = AUDIENCES[(next + AUDIENCES.length) % AUDIENCES.length].kind;
                  choose(k2);
                  document.getElementById(`${idBase}-tab-${k2}`)?.focus();
                }}
                className={`flex items-center gap-4 rounded-[1.5rem] border p-5 text-left transition-all duration-300 ${active ? "border-violet-600 bg-white shadow-[var(--shadow-card)]" : "border-violet-200 bg-white/50 hover:bg-white"}`}>
                <span className={`grid size-12 shrink-0 place-items-center rounded-2xl transition-colors ${active ? "bg-violet-600 text-white" : "bg-violet-100 text-violet-600"}`}><I className="size-6" /></span>
                <span className="text-lg font-black tracking-tight">{title}</span>
              </button>
            );
          })}
        </div>

        <div id={`${idBase}-panel`} role="tabpanel" aria-labelledby={`${idBase}-tab-${kind}`} className="mt-5 grid gap-5 lg:grid-cols-[1fr_1.4fr]">
          <div className="flex flex-col rounded-[2rem] bg-ink p-8 text-violet-50 sm:p-10">
            <h3 className="text-2xl font-black tracking-tight">{audience.title}</h3>
            <p className="mt-3 text-violet-200/80">{audience.pitch}</p>
            {kind === "student" && (
              <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-6">
                <p className="flex items-center gap-2 font-black"><Sparkle className="size-4 text-violet-400" /> Fastest way in</p>
                <p className="mt-2 text-sm text-violet-200/80">We’re in beta testing. Register for the student beta and we’ll consider you for the next cohort.</p>
                <a className="btn btn-light mt-5 w-full" href={links.betaRegister} target="_blank" rel="noopener" onClick={() => trackCta("beta_register", device)}>
                  Register for the beta <ArrowRight className="size-4" />
                </a>
              </div>
            )}
            <p className="mt-auto pt-8 text-sm text-violet-300/70">We’ll email you a confirmation right away and reply within a few working days.</p>
          </div>

          <div className="relative rounded-[2rem] border border-white bg-white/70 p-6 shadow-[var(--shadow-card)] sm:p-10">
            {finished ? (
              <div className="flex min-h-[22rem] flex-col items-center justify-center text-center" role="status">
                <span className="grid size-16 place-items-center rounded-full bg-violet-600 text-white"><Check className="size-8" /></span>
                <h3 className="mt-6 text-3xl font-black tracking-tight">{state.status === "done" ? "Thanks for reaching out!" : "We already have your details."}</h3>
                <p className="mt-3 max-w-md text-ink-soft">
                  {state.status === "done"
                    ? <>We’ve sent a confirmation to <strong className="text-ink">{state.email || "your inbox"}</strong>. Our team will reach out to you by email soon.</>
                    : "You’ve contacted us with this email before. Our team has your message and will reach out by email."}
                </p>
                <button type="button" className="btn btn-ghost-dark mt-8" onClick={() => { setState({ status: "idle" }); setForms((a) => ({ ...a, [kind]: {} })); }}>Send another</button>
              </div>
            ) : (
              <form noValidate onSubmit={onSubmit} className="ph-no-capture grid gap-5 sm:grid-cols-2" aria-busy={state.status === "sending"}>
                {FIELDS[kind].map((f) => <Field key={`${kind}-${f.name}`} f={f} value={form[f.name]} error={errors[f.name]} onChange={set} idBase={idBase} />)}
                <div className="absolute -left-[9999px]" aria-hidden="true">
                  <label>Website <input name="website" tabIndex={-1} autoComplete="off" /></label>
                </div>
                <div className="flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-ink-soft">We only use these details to reply to you.</p>
                  <button type="submit" className="btn btn-primary !min-h-14 !px-8" disabled={state.status === "sending"}>
                    {state.status === "sending" ? "Sending…" : <>Send <ArrowRight className="size-4" /></>}
                  </button>
                </div>
                <p role="alert" aria-live="assertive" className="text-sm font-semibold text-error sm:col-span-2 empty:hidden">
                  {state.status === "error" ? state.message : ""}
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
