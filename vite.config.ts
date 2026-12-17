import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import path from "node:path";

export default defineConfig({
  plugins: [tailwindcss(), reactRouter()],
  define: {
    __SITE_URL__: JSON.stringify(process.env.SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:5173")),
  },
  build: {
    rolldownOptions: {
      output: {
        // Small shared helpers get their own chunk, so the bundler never merges them into the lazy Motion chunk
        // (which would drag Motion into the first load).
        advancedChunks: {
          groups: [{ name: "shared", test: /[\/]app[\/](lib|motion)[\/]/ }],
        },
      },
    },
  },
  resolve: {
    alias: {
      "~": path.resolve("app"),
      "@content": path.resolve("content"),
    },
  },
});
