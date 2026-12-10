import { RiBox3Line } from "@remixicon/react"
import type { TNavItem } from "@web/components/layout/nav-items"
import {
	SEARCH_ITEM_KIND,
	toAdminSearchGroups,
	toItemId,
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
