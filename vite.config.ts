import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// base "./" faz o site funcionar em qualquer lugar:
// GitHub Pages (subpasta), Netlify, Cloudflare Pages, Vercel ou pasta local.
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  build: { outDir: "dist", emptyOutDir: true },
});
