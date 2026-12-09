import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// https://vite.dev/config/
export default defineConfig(({ isSsrBuild, command }) => ({
  // Must be "/" for SSR – relative paths break server-rendered asset URLs
  base: "/",
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      // Observability disabled for now; see src/lib/observabilityStub.js.
      "margg-observability/browser": path.resolve(__dirname, "./src/lib/observabilityStub.js"),
      "@": path.resolve(__dirname, "./src"),
      "@assets": path.resolve(__dirname, "./src/assets"),
      "@constants": path.resolve(__dirname, "./src/constants"),
      "@containers": path.resolve(__dirname, "./src/containers"),
      "@store": path.resolve(__dirname, "./src/store"),
      "@content": path.resolve(__dirname, "./src/content"),
    },
  },
  build: {
    // Client → dist/client/   Server → dist/server/
    outDir: isSsrBuild ? "dist/server" : "dist/client",
    // Emit manifest so the server can reference hashed asset filenames if needed
    ssrManifest: !isSsrBuild,
    // Minification
    minify: "esbuild",
    cssMinify: true,
    // Optimize chunk splitting
    rollupOptions: isSsrBuild ? {} : {
      output: {
        manualChunks: {
          vendor: ["react", "react-dom", "react-router-dom"],
          redux: ["@reduxjs/toolkit", "react-redux"],
          styles: ["styled-components"],
        },
      },
    },
  },
  ssr: {
    // styled-components ships CJS; force Vite to bundle + ESM-ify it in SSR
    // so `styled.div`, `styled.section`, etc. resolve correctly server-side
    // Bundle every dependency into the server build: Vercel's file tracing misses some ESM entry points
    // (react-router-dom), and a self-contained entry-server.js needs no node_modules at runtime.
    // Dev SSR loads CommonJS deps (react) natively, so bundle only for builds.
    noExternal: command === "build" ? true : ["styled-components", "react-loader-spinner"],
  },
  server: {
    port: 9000,
  },
}));
