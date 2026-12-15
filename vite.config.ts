import { loadEnv, type Plugin } from "vite";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

/** Emits `.well-known/assetlinks.json` during production builds when TWA fingerprints are configured. */
function twaAssetLinksPlugin(
  packageName: string,
  fingerprintsRaw: string
): Plugin {
  const fingerprints = fingerprintsRaw
    .split(",")
    .map((fp) => fp.trim())
    .filter(Boolean);

  return {
    name: "twa-asset-links",
    apply: "build",
    generateBundle() {
      if (!packageName || fingerprints.length === 0) {
        return;
      }

      const payload = [
        {
          relation: ["delegate_permission/common.handle_all_urls"],
          target: {
            namespace: "android_app",
            package_name: packageName,
            sha256_cert_fingerprints: fingerprints,
          },
        },
      ];

      this.emitFile({
        type: "asset",
        fileName: ".well-known/assetlinks.json",
        source: `${JSON.stringify(payload, null, 2)}\n`,
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "");
  const twaPackageName = env.TWA_PACKAGE_NAME?.trim() || "in.aromalanil.markitdown";
  const twaFingerprints = env.TWA_SHA256_FINGERPRINTS || "";

  return {
    plugins: [
      react(),
      twaAssetLinksPlugin(twaPackageName, twaFingerprints),
      VitePWA({
        registerType: "prompt",
        manifest: false,
        workbox: {
          globPatterns: ["**/*.{js,css,html,ico,png,svg,webp,json}"],
          globIgnores: [".well-known/**", "favicon/mstile-*.png"],
          navigateFallbackDenylist: [/^\/\.well-known\//, /^\/privacy(\/|\.html)?$/],
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: "StaleWhileRevalidate",
              options: {
                cacheName: "google-fonts-stylesheets",
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: "CacheFirst",
              options: {
                cacheName: "google-fonts-webfonts",
                expiration: {
                  maxEntries: 20,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
      }),
    ],
    test: {
      environment: "jsdom",
      setupFiles: "./src/setupTests.ts",
      globals: true,
      server: {
        deps: {
          inline: ["react-rhino"],
        },
      },
    },
  };
});
