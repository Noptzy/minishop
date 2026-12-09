import { readFileSync } from "node:fs"
import type { Browser, BrowserContext } from "@playwright/test"

const TOKEN_KEY = "minishop:admin-token"

export const ADMIN_TOKEN_FILE = "e2e/.auth/admin-token.txt"

export const ADMIN = {
	email: process.env.E2E_ADMIN_EMAIL ?? "admin@gmail.com",
	password: process.env.E2E_ADMIN_PASSWORD ?? "minishop12345",
}

export function readAdminToken(): string {
	return readFileSync(ADMIN_TOKEN_FILE, "utf8").trim()
}

export async function openAdminContext(browser: Browser): Promise<BrowserContext> {
	const token = readAdminToken()
	const context = await browser.newContext()
	await context.addInitScript(({ key, value }) => window.sessionStorage.setItem(key, value), {
		key: TOKEN_KEY,
		value: token,
	})
	return context
}
