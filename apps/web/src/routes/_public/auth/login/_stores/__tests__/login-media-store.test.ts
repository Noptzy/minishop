import {
	loginMediaStore,
	setLoginMediaPaused,
} from "@web/routes/_public/auth/login/_stores/login-media-store"
import { afterEach, describe, expect, it } from "vitest"

afterEach(() => setLoginMediaPaused(false))

describe("loginMediaStore", () => {
	it("plays by default and remembers a pause and a resume", () => {
		expect(loginMediaStore.state.isPaused).toBe(false)

		setLoginMediaPaused(true)
		expect(loginMediaStore.state.isPaused).toBe(true)

		setLoginMediaPaused(false)
		expect(loginMediaStore.state.isPaused).toBe(false)
	})
})
