// Enquiry forms → service-core public routes (no auth, 5 requests per IP per hour).
// The server validates again; this keeps people from waiting on a round trip for typos.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_DIGITS = /^\d{10,15}$/;

const text = (v, max = 120) => String(v ?? "").trim().slice(0, max);
const digits = (v) => String(v ?? "").replace(/\D/g, "");

export const ORG_TYPES = [
  { value: "college", label: "College" },
  { value: "university", label: "University" },
  { value: "school", label: "School" },
  { value: "training_partner", label: "Training partner" },
];

/** Returns { body, errors } for a form kind. errors maps field → message. */
export function buildEnquiry(kind, form) {
  const errors = {};
  const email = text(form.email, 254).toLowerCase();
  if (!EMAIL.test(email)) errors.email = "Enter a valid email address.";
  const phone = digits(form.phone);
  if (phone && !PHONE_DIGITS.test(phone)) errors.phone = "Enter a 10–15 digit phone number.";
  const need = (field, label) => {
    const v = text(form[field]);
    if (!v) errors[field] = `${label} is required.`;
    return v;
  };

  let body;
  if (kind === "student") {
    body = {
      firstName: need("firstName", "First name"),
      lastName: need("lastName", "Last name"),
      email,
      phone: phone || undefined,
      collegeName: text(form.collegeName) || undefined,
      branch: text(form.branch, 60) || undefined,
      year: text(form.year, 20) || undefined,
      query: text(form.query, 1000) || undefined,
    };
  } else if (kind === "tutor") {
    body = { fullName: need("fullName", "Full name"), email, phone: phone || undefined, topics: text(form.topics, 500) || undefined };
  } else if (kind === "organisation") {
    const students = digits(form.numberOfStudents);
    body = {
      organisationType: ORG_TYPES.some((t) => t.value === form.organisationType) ? form.organisationType : undefined,
      organisationName: need("organisationName", "Institution name"),
      numberOfStudents: students ? Number(students) : undefined,
      phone: phone || undefined,
      email,
    };
  } else {
    throw new Error(`Unknown enquiry kind: ${kind}`);
  }
  return { body, errors };
}

// service-core per build environment (same targets as margg-e2e/targets.ts). VITE_CORE_URL overrides any of them;
// content.json api.baseUrl is the last resort.
const CORE_BY_ENV = {
  development: "http://localhost:4002",
  staging: "https://api.diwaytech.in/service-core",
  uat: "https://api.diwaytech.in/service-core",
  production: "https://api.margg.xyz/service-core",
};
export const coreBaseUrl = (fallback) => import.meta.env.VITE_CORE_URL || CORE_BY_ENV[import.meta.env.VITE_APP_ENV] || fallback;

/** POSTs an enquiry. Resolves "created" | "duplicate"; throws an Error with a message safe to show. */
export async function submitEnquiry(baseUrl, path, body) {
  let res;
  try {
    res = await fetch(`${baseUrl.replace(/\/$/, "")}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw new Error("We couldn’t reach MARGG. Check your connection and try again.");
  }
  if (res.status === 201) return "created";
  if (res.status === 409) return "duplicate";
  if (res.status === 429) throw new Error("You’ve sent a few requests already. Please try again in an hour.");
  const json = await res.json().catch(() => ({}));
  const message = typeof json?.error === "string" ? json.error : json?.error?.notifyUser;
  throw new Error(res.status === 400 && message ? message : "Something went wrong on our side. Please try again in a moment.");
}
