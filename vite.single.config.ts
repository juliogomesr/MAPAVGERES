import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { viteSingleFile } from "vite-plugin-singlefile";

// Gera um único arquivo HTML autossuficiente (dist-single/index.html)
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss(), viteSingleFile()],
  build: { outDir: "dist-single", emptyOutDir: true, assetsInlineLimit: 100000000 },
});
