import type { paths } from "@web/libs/api/schema"
import { readToken } from "@web/libs/api/token-store"
import createClient from "openapi-fetch"

const DEFAULT_API_BASE_URL = "/api"

export const api = createClient<paths>({
	baseUrl: import.meta.env.VITE_API_URL ?? DEFAULT_API_BASE_URL,
})

api.use({
	onRequest({ request }) {
		const token = readToken()
		if (token) request.headers.set("Authorization", `Bearer ${token}`)
		return request
	},
})
