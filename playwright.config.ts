import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./e2e",
  workers: 1,
  timeout: 30000,
  use: {
    baseURL: "http://127.0.0.1:3030",
    launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined },
    viewport: { width: 390, height: 844 },
  },
  webServer: {
    // Keep automated runs isolated even when .env.local has real credentials.
    env: { OPENAI_API_KEY: "" },
    command: "npm start -- --hostname 127.0.0.1 --port 3030",
    url: "http://127.0.0.1:3030",
    timeout: 45000,
  },
  reporter: "list",
});
