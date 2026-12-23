import { defineConfig } from "spacepress";

export default defineConfig({
  name: "whitman",
  browser: { whitman: "browser/whitman.ts" },
  meta: {
    title: "Whitman",
    description: "The WordPress block editor for your Markdown files",
    favicon: "./src-tauri/icons/whitman.svg",
  },
});
