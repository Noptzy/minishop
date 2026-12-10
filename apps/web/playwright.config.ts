import { defineConfig } from "@playwright/test"

const BASE_URL = process.env.E2E_BASE_URL ?? "http://localhost:3000"
const TEST_TIMEOUT_MS = 60_000
const EXPECT_TIMEOUT_MS = 10_000

export default defineConfig({
	testDir: "./e2e",
	globalSetup: "./e2e/global-setup.ts",
	timeout: TEST_TIMEOUT_MS,
	expect: { timeout: EXPECT_TIMEOUT_MS },
	fullyParallel: false,
	workers: 1,
	retries: 0,
	reporter: [["list"]],
	outputDir: "./e2e/.results",
	use: {
		baseURL: BASE_URL,
		channel: process.env.E2E_CHANNEL,
		launchOptions: {
			args: process.env.E2E_SECURE_ORIGIN
				? [`--unsafely-treat-insecure-origin-as-secure=${process.env.E2E_SECURE_ORIGIN}`]
				: [],
		},
		trace: "retain-on-failure",
		screenshot: "only-on-failure",
		video: "retain-on-failure",
		locale: "id-ID",
		timezoneId: "Asia/Jakarta",
	},
})
