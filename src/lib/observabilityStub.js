// shortcut: no-op stand-in for margg-observability/browser (private GitHub dep breaks Vercel installs).
// Re-enable: remove the alias in vite.config.js and add the dependency back to package.json.
const noop = () => {};
export const initBrowserObservability = noop;
export const captureWebVitals = noop;
export const track = noop;
export const Sentry = { captureException: () => undefined };
