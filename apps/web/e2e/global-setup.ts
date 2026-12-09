import { mkdirSync, writeFileSync } from "node:fs"
import { dirname } from "node:path"
import { type FullConfig, request } from "@playwright/test"
import { ADMIN, ADMIN_TOKEN_FILE } from "./admin-session"
import { apiPath } from "./api"

const MAX_ATTEMPTS = 4
const DEFAULT_RETRY_SECONDS = 30
const MS_PER_SECOND = 1000
const OK = 200
const TOO_MANY_REQUESTS = 429

function pause(milliseconds: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, milliseconds))
}

export default async function globalSetup(config: FullConfig): Promise<void> {
	const baseURL = config.projects[0]?.use.baseURL
	const api = await request.newContext({ baseURL })

	for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
		const response = await api.post(apiPath("/api/v1/admin/login"), {
			data: { email: ADMIN.email, password: ADMIN.password },
		})

		if (response.status() === OK) {
			const body: { data: { token: string } } = await response.json()
			mkdirSync(dirname(ADMIN_TOKEN_FILE), { recursive: true })
			writeFileSync(ADMIN_TOKEN_FILE, body.data.token)
			await api.dispose()
			return
		}

		if (response.status() !== TOO_MANY_REQUESTS) {
			throw new Error(`Admin login failed with status ${response.status()}`)
		}

		const retryAfter = Number(response.headers()["retry-after"] ?? DEFAULT_RETRY_SECONDS)
		await pause((Number.isFinite(retryAfter) ? retryAfter : DEFAULT_RETRY_SECONDS) * MS_PER_SECOND)
	}

	throw new Error("Admin login stayed rate limited")
}
