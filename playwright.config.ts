import { defineConfig, devices } from "@playwright/test";

const PORT = 4100;
const baseURL = process.env.UAT_BASE_URL ?? `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: "./tests/uat",
  timeout: 30_000,
  fullyParallel: true,
  reporter: [["html", { outputFolder: "playwright-report" }], ["list"]],
  use: { baseURL, trace: "on-first-retry", screenshot: "only-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["iPhone 14"] } },
  ],
  webServer: process.env.UAT_BASE_URL
    ? undefined
    : { command: `npm run dev`, url: baseURL, reuseExistingServer: true, timeout: 120_000 },
});
