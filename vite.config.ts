import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { staticHero } from "./src/staticHero";

// https://vitejs.dev/config/
export default defineConfig({
  base: '/portfolio-site/',
  plugins: [
    react(),
    {
      name: "static-hero",
      transformIndexHtml: (html) => html.replace('<div id="root"></div>', staticHero),
    },
  ],
  assetsInclude: ["**/*.glb"],
  build: {
    target: "es2020",
    sourcemap: false,
  },
});
