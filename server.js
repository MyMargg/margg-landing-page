/**
 * server.js  –  Express SSR server
 *
 * Development  (NODE_ENV !== 'production')
 *   • Spins up Vite dev server in middleware mode
 *   • SSR module loaded via vite.ssrLoadModule (hot-reloaded)
 *   • Reads index.html from disk and transforms it through Vite
 *
 * Production   (NODE_ENV === 'production')
 *   • Serves dist/client/ as static assets
 *   • Imports pre-built dist/server/entry-server.js
 *   • Reads dist/client/index.html as the HTML template
 *
 * Per-request flow
 * ────────────────
 *   1. Fetch content (remote URL → fallback via server/fetchContent.js)
 *   2. entry-server.render(url, content)
 *      – creates fresh Redux store, dispatches content, renderToString
 *      – collects styled-components style tags
 *   3. buildHead injects meta / OG / JSON-LD / style tags
 *   4. Serialize Redux state → window.__PRELOADED_STATE__
 *   5. Stream full HTML to browser
 *
 * Vercel
 * ──────
 *   The default export is the Vercel Node.js serverless handler.
 *   See vercel.json for route config.
 */

import express from "express";
import compression from "compression";
import { createHash } from "crypto";
import { readFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

import { fetchContent } from "./server/fetchContent.js";
import { buildHead } from "./server/buildHead.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const isProduction = process.env.NODE_ENV === "production";
const PORT = process.env.PORT ?? 9000;

// Safely serialize Redux state for inline <script> injection (no XSS)
function serializeState(state) {
  return JSON.stringify(state)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/\//g, "\\u002f");
}

// Runs in <head> before first paint. Takes over scroll restoration (the page restores the reader's section itself,
// see src/landing/scrollMemory.js) and decides whether the cinematic intro plays:
//   INTRO_MODE=session (default) once per browser session · always · off
//   ?intro=1 or the dev switch (localStorage margg-intro-always=1) force it on reload.
// Never for reduced motion or crawlers.
const INTRO_MODE = ["always", "off"].includes(process.env.INTRO_MODE) ? process.env.INTRO_MODE : "session";
const INTRO_GATE = `try{history.scrollRestoration="manual";${INTRO_MODE === "off" ? "" : `var a=${INTRO_MODE === "always"}||localStorage.getItem("margg-intro-always")==="1"||/[?&]intro=1/.test(location.search);if((a||!sessionStorage.getItem("margg-intro"))&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&!/bot|crawl|spider|lighthouse|headless/i.test(navigator.userAgent))document.documentElement.classList.add("intro")`}}catch(e){}`;
const INTRO_GATE_HASH = createHash("sha256").update(INTRO_GATE).digest("base64");

// Production security headers. The only inline script (preloaded state) is allowed by its hash, so the
// policy stays valid when a CDN caches the HTML (a per-request nonce would not).
const API_ORIGINS = ["https://api.margg.xyz", "https://api.diwaytech.in", process.env.VITE_CORE_URL].filter(Boolean);
function securityHeaders(inlineScript) {
  const hash = createHash("sha256").update(inlineScript).digest("base64");
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'sha256-${hash}' 'sha256-${INTRO_GATE_HASH}' https://*.posthog.com`,
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data:", // Vite inlines the small extended-Latin Lato files
    "img-src 'self' data: blob: https:",
    `connect-src 'self' ${API_ORIGINS.join(" ")} https://*.posthog.com https://*.sentry.io`,
    "worker-src 'self' blob:",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
    "upgrade-insecure-requests",
  ].join("; ");
  return {
    "Content-Security-Policy": csp,
    "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
    "Cross-Origin-Opener-Policy": "same-origin",
  };
}

// ── App factory ───────────────────────────────────────────────────────────────
// Instantiated once and reused across requests (important for Vercel cold-start)

let vite;
let prodRender;
let prodTemplate;

async function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.use(compression());

  if (!isProduction) {
    // ── DEV: Vite middleware handles HMR + module transforms ─────────────────
    const { createServer: createViteServer } = await import("vite");
    vite = await createViteServer({
      // Own HMR port: student-web's Vite already uses the default 24678 locally.
      server: { middlewareMode: true, hmr: { port: 24679 } },
      appType: "custom",
    });
    app.use(vite.middlewares);
  } else {
    // ── PROD: serve pre-built client assets ──────────────────────────────────
    app.use(
      "/assets",
      express.static(resolve(__dirname, "dist/client/assets"), {
        maxAge: "1y",
        immutable: true,
      }),
    );
    app.use(
      express.static(resolve(__dirname, "dist/client"), {
        index: false,
        maxAge: "7d",
        setHeaders(res, filePath) {
          // HTML should not be cached aggressively
          if (filePath.endsWith(".html")) {
            res.setHeader("Cache-Control", "no-cache");
          }
          // Images get long cache
          if (/\.(png|jpg|jpeg|webp|avif|svg|ico|gif)$/i.test(filePath)) {
            res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
          }
        },
      }),
    );

    // Cache the server render module and HTML template at startup
    const mod = await import("./dist/server/entry-server.js");
    prodRender = mod.render;
    prodTemplate = readFileSync(
      resolve(__dirname, "dist/client/index.html"),
      "utf-8",
    );
  }

  // ── Request handler ─────────────────────────────────────────────────────────
  // Express v5 / path-to-regexp v8 requires named wildcards — bare "*" throws
  app.use("*splat", async (req, res) => {
    const url = req.originalUrl;

    try {
      // 1. Fetch content (server-side – no CORS)
      const content = await fetchContent();

      // 2. Load render function
      let render;
      let template;
      if (!isProduction) {
        render = (await vite.ssrLoadModule("/src/entry-server.jsx")).render;
        template = readFileSync(resolve(__dirname, "index.html"), "utf-8");
        template = await vite.transformIndexHtml(url, template);
      } else {
        render = prodRender;
        template = prodTemplate;
      }

      // 3. Render React to string (returns html + styleTags + redux state)
      const { html: appHtml, styleTags, state } = await render(url, content);

      // 4. Build <head> injection (meta, OG, JSON-LD, styled-components styles)
      const headInjection = buildHead(content, styleTags, { url });

      // 5. Assemble final HTML
      const stateScript = `window.__PRELOADED_STATE__=${serializeState(state)}`;
      const html = template
        .replace("<!--intro-gate-->", `<script>${INTRO_GATE}</script>`)
        .replace("<!--ssr-head-->", headInjection)
        .replace("<!--ssr-html-->", appHtml)
        .replace("<!--ssr-state-->", `<script>${stateScript}</script>`);

      res.status(200).set({
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
        "X-Content-Type-Options": "nosniff",
        ...(isProduction ? securityHeaders(stateScript) : {}),
      }).end(html);
    } catch (err) {
      if (!isProduction && vite) {
        vite.ssrFixStacktrace(err);
      }
      console.error("[server] render error:", err);
      res.status(500).end(isProduction ? "Something went wrong. Please reload the page." : err.message);
    }
  });

  return app;
}

// ── Singleton app promise (module-level cache, shared across requests) ────────

let appPromise;
function getApp() {
  if (!appPromise) appPromise = createApp();
  return appPromise;
}

// ── Local dev + production boot ───────────────────────────────────────────────
// VERCEL=1 is automatically set by Vercel – skip listen() there

if (!process.env.VERCEL) {
  getApp().then((app) => {
    app.listen(PORT, () => {
      console.log(
        `[server] http://localhost:${PORT}  (${isProduction ? "production" : "development"})`,
      );
    });
  });
}

// ── Vercel serverless handler export ─────────────────────────────────────────

export default async (req, res) => {
  const app = await getApp();
  app(req, res);
};
