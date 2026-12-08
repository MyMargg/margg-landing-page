/**
 * entry-client.jsx
 *
 * Browser entry point. Hydrates the server-rendered HTML using the Redux state
 * that was serialized into window.__PRELOADED_STATE__ by the Express server.
 */

import { Component, StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import { configureStore } from "@reduxjs/toolkit";

import appReducer from "./store/appSlice";
import userReducer from "./landing/app/shims/store/userSlice";
import contentReducer from "./store/contentSlice";
import "./index.css";
import App from "./App.jsx";

// Scroll reveals hide content only when JavaScript runs (see .js .reveal in index.css).
document.documentElement.classList.add("js");

// Sentry + PostHog through the shared package, loaded after the page is interactive. Inactive without keys.
const observability = () => import("margg-observability/browser");
const env = import.meta.env.VITE_APP_ENV === "production" ? "prod" : import.meta.env.VITE_APP_ENV === "staging" ? "stage" : "dev";
window.addEventListener("load", () => {
  observability().then(({ initBrowserObservability, captureWebVitals }) => {
    initBrowserObservability({
      app: "landing-page",
      sentryDsn: import.meta.env.VITE_SENTRY_DSN,
      posthogKey: import.meta.env.VITE_POSTHOG_KEY,
      posthogHost: import.meta.env.VITE_POSTHOG_HOST,
      release: import.meta.env.VITE_RELEASE || "dev",
      env,
      apiOrigins: [/^https:\/\/api\.margg\.xyz\//, /^https:\/\/api\.diwaytech\.in\//, /^http:\/\/localhost:\d+\//],
    });
    captureWebVitals();
  }).catch(() => {});
}, { once: true });

class ErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error) {
    observability().then(({ Sentry, track }) => {
      const id = Sentry.captureException(error);
      track("error_boundary_shown", { route: "/", sentry_event_id: id });
    }).catch(() => {});
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: "2rem", textAlign: "center", fontFamily: "Lato, sans-serif" }}>
        <div>
          <h1 style={{ fontSize: "2rem", fontWeight: 900 }}>Something went wrong.</h1>
          <p style={{ marginTop: "0.75rem", opacity: 0.8 }}>Please reload the page. If it keeps happening, email margglive@gmail.com.</p>
          <button type="button" className="btn btn-primary" style={{ marginTop: "1.5rem" }} onClick={() => window.location.reload()}>Reload</button>
        </div>
      </main>
    );
  }
}

// Pick up the pre-populated state injected by the server.
const preloadedState = window.__PRELOADED_STATE__;
delete window.__PRELOADED_STATE__; // clean up – don't leave sensitive data on window

const store = configureStore({
  reducer: {
    app: appReducer,
    content: contentReducer,
    user: userReducer,
  },
  preloadedState,
});

hydrateRoot(
  document.getElementById("root"),
  <StrictMode>
    <ErrorBoundary>
      <Provider store={store}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </Provider>
    </ErrorBoundary>
  </StrictMode>,
);
