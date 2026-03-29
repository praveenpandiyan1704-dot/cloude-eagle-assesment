import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
    // Directory that contains test files
    testDir: "./tests",

    // Maximum time one test can run for
    timeout: 120_000,

    // Expect / assertion timeout
    expect: {
        timeout: 15_000,
    },

    // Fail the build on CI if you accidentally left test.only
    forbidOnly: !!process.env.CI,

    // Retry on CI only
    retries: process.env.CI ? 1 : 0,

    // Reporter to use
    reporter: [["html", { open: "never" }], ["list"]],

    use: {
        baseURL: "https://www.amazon.in",

        // Generous action timeout for slow Amazon pages
        actionTimeout: 30_000,
        navigationTimeout: 60_000,

        // Run in headed mode by default to mitigate bot detection.
        // Set HEADLESS=true env var to override (e.g. for CI with CAPTCHA bypass).
        headless: process.env.HEADLESS === "true",

        viewport: { width: 1280, height: 800 },

        // Capture screenshot and video only on test failure
        screenshot: "only-on-failure",
        video: "retain-on-failure",

        // Slow down by 100 ms to appear more human-like
        launchOptions: {
            slowMo: 100,
        },
    },

    projects: [
        {
            name: "chromium",
            use: { ...devices["Desktop Chrome"] },
        },
    ],
});
