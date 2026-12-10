import { m } from "@web/libs/paraglide"
import { dashboardFixture } from "@web/routes/_authenticated/dashboard/_hooks/__tests__/fixtures"
import { toInventory } from "@web/routes/_authenticated/dashboard/_hooks/to-inventory"
import { describe, expect, it } from "vitest"

const emptyShop = {
	activeProducts: 0,
	outOfStock: 0,
	lowStock: 0,
	healthy: 0,
	lowStockThreshold: 5,
}

describe("toInventory", () => {
	it("maps the three stock states to green, yellow and red rings", () => {
		const inventory = toInventory(dashboardFixture())

		expect(inventory.segments.map((segment) => [segment.id, segment.value, segment.tone])).toEqual([
			["healthy", 7, "success"],
			["low", 2, "warning"],
			["out", 1, "danger"],
		])
		expect(inventory.legend.map((item) => item.countLabel)).toEqual(["7", "2", "1"])
	})

	it("leads with how many active products are safe", () => {
		const inventory = toInventory(dashboardFixture())

		expect(inventory.headline).toBe("7 dari 10")
		expect(inventory.isEmpty).toBe(false)
	})

	it("explains each ring with its share of the active products", () => {
		const inventory = toInventory(dashboardFixture())

		expect(inventory.segments[0]?.tip).toEqual({
			title: m.dashboard_inventory_healthy(),
			value: m.dashboard_inventory_tip_value({ count: "7", total: "10", percent: "70%" }),
		})
		expect(inventory.segments[2]?.tip.title).toBe(m.dashboard_inventory_out())
	})

	it("spells out the real low stock limit from the server in plain words", () => {
		const inventory = toInventory(
			dashboardFixture({
				inventory: { ...emptyShop, activeProducts: 3, healthy: 3, lowStockThreshold: 12 },
			}),
		)

		expect(inventory.caption).toBe("Hampir habis berarti sisa 12 barang atau kurang.")
		expect(inventory.legend[0]?.note).toBe("Sisa lebih dari 12")
		expect(inventory.legend[1]?.note).toBe("Sisa 1 sampai 12")
		expect(inventory.legend[2]?.note).toBe("Tidak bisa dibeli")
	})

	it("shows zero percent, not NaN, and flags a shop without products as empty", () => {
		const inventory = toInventory(dashboardFixture({ inventory: emptyShop }))

		expect(inventory.segments.every((segment) => segment.value === 0)).toBe(true)
		expect(inventory.segments[0]?.tip.value).toBe(
			m.dashboard_inventory_tip_value({ count: "0", total: "0", percent: "0%" }),
		)
		expect(inventory.headline).toBe("0 dari 0")
		expect(inventory.isEmpty).toBe(true)
	})

	it("formats huge counts with thousands separators", () => {
		const inventory = toInventory(
			dashboardFixture({
				inventory: { ...emptyShop, activeProducts: 120_000, healthy: 119_999, outOfStock: 1 },
			}),
		)

		expect(inventory.headline).toBe("119.999 dari 120.000")
	})
})
