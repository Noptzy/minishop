import {
	adminSearchStore,
	closeAdminSearch,
	openAdminSearch,
	setAdminSearchOpen,
	setAdminSearchQuery,
	toggleAdminSearch,
} from "@web/components/layout/admin-search-store"
import { beforeEach, describe, expect, it } from "vitest"

beforeEach(() => {
	closeAdminSearch()
	setAdminSearchQuery("")
})

describe("adminSearchStore", () => {
	it("starts closed and empty", () => {
		expect(adminSearchStore.state).toEqual({ isOpen: false, query: "" })
	})

	it("opens with a clean query even if text was left behind", () => {
		setAdminSearchQuery("produk")

		openAdminSearch()

		expect(adminSearchStore.state).toEqual({ isOpen: true, query: "" })
	})

	it("keeps the query when it closes", () => {
		openAdminSearch()
		setAdminSearchQuery("pesanan")

		closeAdminSearch()

		expect(adminSearchStore.state).toEqual({ isOpen: false, query: "pesanan" })
	})

	it("toggles open and closed", () => {
		toggleAdminSearch()
		expect(adminSearchStore.state.isOpen).toBe(true)

		toggleAdminSearch()
		expect(adminSearchStore.state.isOpen).toBe(false)
	})

	it("follows setAdminSearchOpen in both directions", () => {
		setAdminSearchOpen(true)
		expect(adminSearchStore.state.isOpen).toBe(true)

		setAdminSearchOpen(false)
		expect(adminSearchStore.state.isOpen).toBe(false)
	})
})
