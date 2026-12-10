import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  workers: 1,
  timeout: 20000,
  reporter: [["list"], ["json", { outputFile: ".private/results.json" }]],
  use: { baseURL: "http://127.0.0.1:4174", headless: true },
  webServer: {
    command: "node scripts/build.mjs && node scripts/serve.mjs --dist",
    url: "http://127.0.0.1:4174",
    reuseExistingServer: false,
  },
  projects: [{ name: "chromium", use: { browserName: "chromium" } }],
});
