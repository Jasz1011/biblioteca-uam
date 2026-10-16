import { defineConfig, devices } from "@playwright/test";

const externalBaseUrl = process.env.PLAYWRIGHT_BASE_URL;
const chromiumExecutablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  ...(process.env.CI ? {} : { workers: 4 }),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: externalBaseUrl ?? "http://127.0.0.1:3000",
    ...(chromiumExecutablePath
      ? { launchOptions: { executablePath: chromiumExecutablePath } }
      : {}),
    trace: "retain-on-failure"
  },
  projects: [
    { name: "chromium-desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "chromium-mobile", use: { ...devices["Pixel 7"] } }
  ],
  ...(externalBaseUrl
    ? {}
    : {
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
      })
});
