import { RiBox3Line } from "@remixicon/react"
import { matchesAllWords } from "@web/components/layout/admin-search-filter"
import type { TNavItem } from "@web/components/layout/nav-items"
import {
	SEARCH_ITEM_KIND,
	toAdminSearchGroups,
	toItemId,
	toLookupPath,
} from "@web/components/layout/to-admin-search-items"
import { PERMISSIONS } from "@web/libs/auth"
import { TOURS } from "@web/libs/tour"
import { describe, expect, it } from "vitest"

const NAV: TNavItem[] = [
	{
		id: "products",
		to: "/products",
		label: () => "Produk",
		icon: RiBox3Line,
		permission: PERMISSIONS.products.list,
	},
	{
		id: "orders",
		to: "/orders",
		label: () => "Pesanan",
		icon: RiBox3Line,
		permission: PERMISSIONS.orders.list,
	},
]

describe("toAdminSearchGroups", () => {
	it("lists pages and tours when everything is allowed", () => {
		const groups = toAdminSearchGroups({ navItems: NAV, tours: TOURS, hasPermission: () => true })

		expect(groups.map((group) => group.id)).toEqual([SEARCH_ITEM_KIND.page, SEARCH_ITEM_KIND.tour])
		expect(groups[0]?.items.map((item) => item.label)).toEqual(["Produk", "Pesanan"])
		expect(groups[1]?.items).toHaveLength(TOURS.length)
	})

	it("hides pages and tours the admin has no permission for", () => {
		const groups = toAdminSearchGroups({
			navItems: NAV,
			tours: TOURS,
			hasPermission: (permission) => permission === PERMISSIONS.orders.list,
		})

		expect(groups[0]?.items.map((item) => item.label)).toEqual(["Pesanan"])
		expect(groups[1]?.items.map((item) => item.id)).toEqual([
			toItemId(SEARCH_ITEM_KIND.tour, "orders"),
		])
	})

	it("returns no groups when nothing is allowed", () => {
		expect(
			toAdminSearchGroups({ navItems: NAV, tours: TOURS, hasPermission: () => false }),
		).toEqual([])
	})

	it("drops a group that ends up empty instead of showing a bare heading", () => {
		const groups = toAdminSearchGroups({ navItems: [], tours: TOURS, hasPermission: () => true })

		expect(groups.map((group) => group.id)).toEqual([SEARCH_ITEM_KIND.tour])
	})

	it("lets a tour be found by its keywords and not only by its title", () => {
		const groups = toAdminSearchGroups({ navItems: [], tours: TOURS, hasPermission: () => true })
		const products = groups[0]?.items.find(
			(item) => item.id === toItemId(SEARCH_ITEM_KIND.tour, "products"),
		)

		expect(products?.textValue.toLowerCase()).toContain("tambah")
		expect(products?.textValue.toLowerCase()).toContain("foto")
	})

	it("finds the add product guide by the plain phrase a newcomer would type", () => {
		const groups = toAdminSearchGroups({ navItems: [], tours: TOURS, hasPermission: () => true })
		const products = groups[0]?.items.find(
			(item) => item.id === toItemId(SEARCH_ITEM_KIND.tour, "products"),
		)

		expect(products?.textValue.toLowerCase()).toContain("tambah produk")
	})

	it("gives every item an id that cannot clash between a page and a tour", () => {
		const groups = toAdminSearchGroups({ navItems: NAV, tours: TOURS, hasPermission: () => true })
		const ids = groups.flatMap((group) => group.items.map((item) => item.id))

		expect(new Set(ids).size).toBe(ids.length)
	})
})

describe("toAdminSearchGroups lookups", () => {
	const all = () => true

	it("offers to search products and orders for the word that was typed", () => {
		const groups = toAdminSearchGroups({
			navItems: NAV,
			tours: TOURS,
			hasPermission: all,
			query: "kaos",
		})

		expect(groups[0]?.id).toBe(SEARCH_ITEM_KIND.lookup)
		expect(groups[0]?.items.map((item) => item.label)).toEqual([
			"Cari produk “kaos”",
			"Cari pesanan “kaos”",
		])
	})

	it("offers nothing to search for until two letters are typed", () => {
		for (const query of ["", " ", "k", " k ", undefined]) {
			const groups = toAdminSearchGroups({ navItems: NAV, tours: TOURS, hasPermission: all, query })

			expect(groups.some((group) => group.id === SEARCH_ITEM_KIND.lookup)).toBe(false)
		}
	})

	it("only offers a search the admin is allowed to use", () => {
		const groups = toAdminSearchGroups({
			navItems: NAV,
			tours: TOURS,
			hasPermission: (permission) => permission === PERMISSIONS.orders.list,
			query: "budi",
		})

		expect(groups[0]?.items.map((item) => item.id)).toEqual([
			toItemId(SEARCH_ITEM_KIND.lookup, "orders"),
		])
	})

	it("keeps a search item visible through the word filter, whatever was typed", () => {
		for (const query of ["kaos", "cara ubah harga", "  Budi Santoso ", "50% diskon"]) {
			const groups = toAdminSearchGroups({ navItems: NAV, tours: TOURS, hasPermission: all, query })
			const items = groups[0]?.items ?? []

			expect(items.length).toBe(2)
			for (const item of items) expect(matchesAllWords(item.textValue, query)).toBe(true)
		}
	})

	it("finds the change price guide for the phrase a newcomer would type", () => {
		const groups = toAdminSearchGroups({ navItems: [], tours: TOURS, hasPermission: all })
		const guides = groups.flatMap((group) => group.items)
		const found = (query: string) =>
			guides.filter((item) => matchesAllWords(item.textValue, query)).map((item) => item.id)

		expect(found("cara ubah harga")).toEqual([toItemId(SEARCH_ITEM_KIND.tour, "edit-product")])
		expect(found("ubah harga")).toEqual([toItemId(SEARCH_ITEM_KIND.tour, "edit-product")])
		expect(found("ganti stok")).toEqual([toItemId(SEARCH_ITEM_KIND.tour, "edit-product")])
		expect(found("tambah produk")).toEqual([toItemId(SEARCH_ITEM_KIND.tour, "products")])
		expect(found("harga")).toEqual([
			toItemId(SEARCH_ITEM_KIND.tour, "products"),
			toItemId(SEARCH_ITEM_KIND.tour, "edit-product"),
		])
	})
})

describe("toLookupPath", () => {
	it("opens the list with the word typed", () => {
		expect(toLookupPath("lookup:products", "kaos")).toBe("/products?q=kaos")
		expect(toLookupPath("lookup:orders", "Budi")).toBe("/orders?q=Budi")
	})

	it("trims the word and escapes it so it cannot break the address", () => {
		expect(toLookupPath("lookup:products", "  kaos polos  ")).toBe("/products?q=kaos%20polos")
		expect(toLookupPath("lookup:products", "a&b=c#d")).toBe("/products?q=a%26b%3Dc%23d")
		expect(toLookupPath("lookup:orders", "../../x")).toBe("/orders?q=..%2F..%2Fx")
	})

	it("goes nowhere for a page, a tour, an unknown id or a word that is too short", () => {
		expect(toLookupPath("page:products", "kaos")).toBeUndefined()
		expect(toLookupPath("tour:products", "kaos")).toBeUndefined()
		expect(toLookupPath("lookup:hantu", "kaos")).toBeUndefined()
		expect(toLookupPath("lookup:products", "k")).toBeUndefined()
		expect(toLookupPath("lookup:products", "   ")).toBeUndefined()
		expect(toLookupPath("", "kaos")).toBeUndefined()
	})
})
