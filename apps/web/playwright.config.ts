import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: "http://127.0.0.1:3000",
    trace: "retain-on-failure"
  },
  projects: [
    { name: "chromium-desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "chromium-mobile", use: { ...devices["Pixel 7"] } }
  ],
  webServer: [
    {
      command: "corepack pnpm@11.22.0 --filter @biblioteca-uam/api start",
      url: "http://127.0.0.1:4000/api/v1/health/live",
      reuseExistingServer: !process.env.CI,
      timeout: 120_000
    },
    {
      command: "corepack pnpm@11.22.0 --filter @biblioteca-uam/web start",
      url: "http://127.0.0.1:3000",
      reuseExistingServer: !process.env.CI,
      timeout: 120_000
    }
  ]
});
