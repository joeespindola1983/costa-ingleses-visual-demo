import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: "./",
  plugins: [react()],
  build: {
    assetsInlineLimit: 1_000_000,
    cssCodeSplit: false,
    modulePreload: false,
  },
});
