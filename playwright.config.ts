import { defineConfig, devices } from "@playwright/test";

const PORT = 4319;
export default defineConfig({
  testDir: "tests",
  testMatch: /.*\.spec\.ts/,
  timeout: 45_000,
  use: { baseURL: `http://localhost:${PORT}`, ...devices["Pixel 7"] },
  webServer: { command: `npx serve build/client -l ${PORT} --no-clipboard`, port: PORT, reuseExistingServer: true },
});
