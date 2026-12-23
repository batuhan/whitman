import { defineConfig } from "spacefast/config";

export default defineConfig({
  name: "Whitman",
  // Spacefast builds the app below by itself. Without these settings it would
  // find Vite and publish the Mac app's window.
  build: { buildCommand: "mkdir -p public", outputDirectory: "public" },
  app: {
    name: "whitman",
    browser: { whitman: "browser/whitman.ts" },
    meta: {
      title: "Whitman",
      description: "The WordPress block editor for your Markdown files",
      favicon: "./src-tauri/icons/whitman.svg",
    },
  },
});
