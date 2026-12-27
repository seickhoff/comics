import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { IPHONE_SCREENS, splashMedia, splashPath } from "./scripts/iphone-screens.ts";

/** The API's local address (server/.env.example). */
const proxy = { "/api": { target: "http://localhost:8788", changeOrigin: true } };

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), appleStartupImages()],
  // Passkeys and invite links are tied to this port, so it must not move when it is taken.
  server: { port: 5181, strictPort: true, proxy },
  preview: { port: 5181, strictPort: true, proxy },
});

/** One splash screen link per iPhone size, from the same table the icon script draws. */
function appleStartupImages(): Plugin {
  return {
    name: "comics:apple-startup-images",
    transformIndexHtml: () =>
      IPHONE_SCREENS.map((screen) => ({
        tag: "link",
        attrs: { rel: "apple-touch-startup-image", href: `/${splashPath(screen)}`, media: splashMedia(screen) },
        injectTo: "head" as const,
      })),
  };
}
