import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: false,
      includeAssets: [
        "Logo.svg",
        "preview.webp",
        "manifest.json",
        "styles/light.css",
        "styles/dark.css",
        "favicon/favicon.ico",
        "favicon/apple-touch-icon.png",
        "favicon/safari-pinned-tab.svg",
        "favicon/favicon-32x32.png",
        "favicon/favicon-16x16.png",
        "favicon/android-chrome-192x192.png",
        "favicon/android-chrome-512x512.png",
      ],
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,webp,json}"],
      },
    }),
  ],
  test: {
    environment: "jsdom",
    setupFiles: "./src/setupTests.ts",
    globals: true,
  },
});
