import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  use: {
    baseURL: "http://127.0.0.1:4321",
    // Keep synthetic clicks and test campaign IDs away from production collectors.
    proxy: { server: "http://127.0.0.1:1", bypass: "127.0.0.1,localhost" }
  },
  webServer: {
    command: "npm run build:verify && npm run preview -- --host 127.0.0.1 --port 4321 --ignore-lock",
    url: "http://127.0.0.1:4321",
    reuseExistingServer: process.env.PLAYWRIGHT_REUSE_SERVER === "1"
  }
});
