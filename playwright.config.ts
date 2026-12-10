import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  timeout: 45_000,
  fullyParallel: false,
  workers: 2,
  reporter: "list",
  use: { baseURL: "http://127.0.0.1:4173/" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } } },
    { name: "mobile", use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } } },
  ],
  webServer: { command: "npm run preview -- --host 127.0.0.1 --strictPort", url: "http://127.0.0.1:4173/", reuseExistingServer: true, timeout: 60_000 },
});