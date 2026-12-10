import {
	clearRecent,
	isRecentItem,
	pushRecent,
	RECENT_LIMIT,
	recentStore,
} from "@web/libs/storefront/recent-store"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const item = (id: string) => ({
	id,
	name: `Produk ${id}`,
	priceLabel: "Rp 10.000",
	imageUrl: undefined,
})

beforeEach(() => {
	window.localStorage.clear()
	clearRecent()
})

afterEach(() => vi.restoreAllMocks())

describe("isRecentItem", () => {
	it("accepts a well formed item with or without a photo", () => {
		expect(isRecentItem(item("a"))).toBe(true)
		expect(isRecentItem({ ...item("a"), imageUrl: "https://img/a.webp" })).toBe(true)
	})

	it("rejects anything else", () => {
		for (const bad of [null, undefined, "x", 4, [], {}, { id: 1, name: "a", priceLabel: "b" }]) {
			expect(isRecentItem(bad)).toBe(false)
		}
		expect(isRecentItem({ ...item("a"), imageUrl: 5 })).toBe(false)
	})
})

describe("recent store", () => {
	it("puts the product just viewed first", () => {
		pushRecent(item("a"))
		pushRecent(item("b"))

		expect(recentStore.state.items.map((entry) => entry.id)).toEqual(["b", "a"])
	})

	it("moves a product viewed again to the front instead of listing it twice", () => {
		pushRecent(item("a"))
		pushRecent(item("b"))
		pushRecent(item("a"))

		expect(recentStore.state.items.map((entry) => entry.id)).toEqual(["a", "b"])
	})

	it("remembers only the most recent products", () => {
		for (let index = 0; index < RECENT_LIMIT + 5; index += 1) pushRecent(item(String(index)))

		expect(recentStore.state.items).toHaveLength(RECENT_LIMIT)
		expect(recentStore.state.items[0]?.id).toBe(String(RECENT_LIMIT + 4))
	})

	it("writes to local storage so the list survives a reload", () => {
		pushRecent(item("a"))

		expect(JSON.parse(window.localStorage.getItem("minishop:recent-products") ?? "[]")).toEqual([
			{ id: "a", name: "Produk a", priceLabel: "Rp 10.000" },
		])
	})

	it("clears the list and the storage", () => {
		pushRecent(item("a"))

		clearRecent()

		expect(recentStore.state.items).toEqual([])
		expect(window.localStorage.getItem("minishop:recent-products")).toBe("[]")
	})

	it("keeps working when local storage refuses to write", () => {
		vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
			throw new Error("quota")
		})

		expect(() => pushRecent(item("a"))).not.toThrow()
		expect(recentStore.state.items).toHaveLength(1)
	})
})
