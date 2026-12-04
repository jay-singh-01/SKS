import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import path from "node:path";

export default defineConfig({
  plugins: [tailwindcss(), reactRouter()],
  define: {
    __SITE_URL__: JSON.stringify(process.env.SITE_URL ?? "http://localhost:5173"),
  },
  resolve: {
    alias: {
      "~": path.resolve("app"),
      "@content": path.resolve("content"),
    },
  },
});
