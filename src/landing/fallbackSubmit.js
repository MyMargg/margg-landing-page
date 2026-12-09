// Backend-free enquiries (content.json → api.submissionMode "emailjs"), the way the site worked before service-core:
// 1. a row in the Google Sheet (Apps Script web app, api.googleSheets.scriptUrl)
// 2. a notification to the MARGG team (EmailJS, api.emailjs.templates[kind])
// 3. a "thanks for your interest" email to the person (EmailJS, api.emailjs.templates[`${kind}_thanks`])
// Switch to the real backend by setting api.submissionMode to "api" (content.json or the remote content override).
import emailjs from "@emailjs/browser";

const SHEET_TAB = { student: "Learners", tutor: "Instructors", organisation: "Partners" };
const LIMIT = 5; // per browser per hour, mirroring service-core's limit (no server to enforce it here)
const KEY = "margg-enquiries";

function underLimit() {
  try {
    const now = Date.now();
    const recent = JSON.parse(localStorage.getItem(KEY) || "[]").filter((t) => now - t < 3600_000);
    if (recent.length >= LIMIT) return false;
    localStorage.setItem(KEY, JSON.stringify([...recent, now]));
  } catch { /* storage unavailable: allow */ }
  return true;
}

// Apps Script returns no CORS headers, so the request is fire-and-forget (opaque response) without a preflight.
async function postToSheet(scriptUrl, kind, body) {
  if (!scriptUrl) return;
  await fetch(scriptUrl, {
    method: "POST",
    mode: "no-cors",
    headers: { "Content-Type": "text/plain" },
    body: JSON.stringify({ _sheet: SHEET_TAB[kind], ...body }),
    signal: AbortSignal.timeout(15000),
  });
}

async function send(cfg, templateKey, vars) {
  const tmpl = cfg?.templates?.[templateKey];
  const account = tmpl && cfg?.accounts?.[tmpl.account];
  if (!tmpl?.templateId || !account?.serviceId || !account?.publicKey) return false; // not configured yet: skip
  await emailjs.send(account.serviceId, tmpl.templateId, vars, { publicKey: account.publicKey });
  return true;
}

/** Same contract as submitEnquiry: resolves "created"; throws an Error with a message safe to show. */
export async function submitWithoutBackend(api, kind, body) {
  if (!underLimit()) throw new Error("You’ve sent a few requests already. Please try again in an hour.");
  const name = body.firstName || body.fullName || body.organisationName || "";
  const vars = {
    ...Object.fromEntries(Object.entries(body).map(([k, v]) => [k, v ?? ""])),
    kind,
    to_email: body.email,
    to_name: name,
    notify_email: api.emailjs?.notifyEmail ?? "",
    submitted_at: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
  };
  const results = await Promise.allSettled([
    postToSheet(api.googleSheets?.scriptUrl, kind, body),
    send(api.emailjs, kind, vars),
    send(api.emailjs, `${kind}_thanks`, vars),
  ]);
  // Saved somewhere = success. Only if the sheet and the team email both failed do we ask the person to retry.
  if (results[0].status === "rejected" && results[1].status === "rejected") {
    throw new Error("We couldn’t send your message. Please check your connection and try again.");
  }
  return "created";
}
