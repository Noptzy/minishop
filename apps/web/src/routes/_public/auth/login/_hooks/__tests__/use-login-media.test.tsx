import { act, renderHook } from "@testing-library/react"
import {
	LOGIN_MEDIA,
	prefersReducedMotion,
	useLoginMedia,
} from "@web/routes/_public/auth/login/_hooks/use-login-media"
import { setLoginMediaPaused } from "@web/routes/_public/auth/login/_stores/login-media-store"
import { afterEach, describe, expect, it, vi } from "vitest"

function mockReducedMotion(matches: boolean) {
	vi.stubGlobal(
		"matchMedia",
		vi.fn().mockImplementation((query: string) => ({ matches, media: query })),
	)
}

afterEach(() => {
	vi.unstubAllGlobals()
	setLoginMediaPaused(false)
})

describe("prefersReducedMotion", () => {
	it("follows the system setting", () => {
		mockReducedMotion(true)
		expect(prefersReducedMotion()).toBe(true)

		mockReducedMotion(false)
		expect(prefersReducedMotion()).toBe(false)
	})

	it("assumes motion is fine when the browser cannot tell", () => {
		vi.stubGlobal("matchMedia", undefined)

		expect(prefersReducedMotion()).toBe(false)
	})
})

describe("useLoginMedia", () => {
	it("starts paused for people who asked for less motion", () => {
		mockReducedMotion(true)
		const { result } = renderHook(() => useLoginMedia())

		expect(result.current.isPaused).toBe(true)
		expect(result.current.toggleLabel).toBe("Putar video")
	})

	it("toggles between pause and play with a matching label", () => {
		mockReducedMotion(false)
		const { result } = renderHook(() => useLoginMedia())

		expect(result.current.toggleLabel).toBe("Jeda video")
		act(() => result.current.toggle())
		expect(result.current.isPaused).toBe(true)
		expect(result.current.toggleLabel).toBe("Putar video")
	})

	it("points at the shop's own promo video and poster", () => {
		expect(LOGIN_MEDIA.video).toBe("/store/hero/promo.mp4")
		expect(LOGIN_MEDIA.poster).toBe("/store/hero/promo.webp")
	})
})
