import {
	toRecentChanges,
	toRecentOrders,
} from "@web/routes/_authenticated/dashboard/_hooks/to-recent"
import type { TDashboardAuditLog } from "@web/routes/_authenticated/dashboard/_schema"
import { shortId } from "@web/utils"
import { describe, expect, it } from "vitest"

function log(action: string): TDashboardAuditLog {
	return {
		id: `log-${action}`,
		actorId: "01JDACTOR0000000000000000",
		entityType: "product",
		entityId: "01JDPRODUCT00000000ABCDEFGH",
		action,
		before: null,
		after: null,
		createdAt: "2026-12-10T05:00:00Z",
	}
}

describe("toRecentOrders", () => {
	it("shows the customer, a short code and the total", () => {
		const [order] = toRecentOrders([
			{
				id: "01JDORDER000000000000ABCDE",
				customerName: "Budi Santoso",
				customerPhone: "0812",
				total: 250_000,
				itemCount: 3,
				createdAt: "2026-12-10T05:00:00Z",
			},
		])

		expect(order?.title).toBe("Budi Santoso")
		expect(order?.subtitle).toBe(`Pesanan ${shortId("01JDORDER000000000000ABCDE")} · 3 barang`)
		expect(order?.total.replace(/\s/g, " ")).toBe("Rp 250.000")
	})

	it("copes with a missing item count and an empty list", () => {
		expect(toRecentOrders([])).toEqual([])
		const [order] = toRecentOrders([
			{
				id: "01JD",
				customerName: "A",
				customerPhone: "1",
				total: 0,
				createdAt: "2026-12-10T05:00:00Z",
			},
		])
		expect(order?.subtitle).toContain("0 barang")
	})
})

describe("toRecentChanges", () => {
	it.each([
		["created", "Produk ditambahkan"],
		["updated", "Produk diubah"],
		["deleted", "Produk dihapus"],
		["restored", "Produk dipulihkan"],
		["stock_adjusted", "Stok diatur"],
	])("names %s in Indonesian", (action, title) => {
		expect(toRecentChanges([log(action)])[0]?.title).toBe(title)
	})

	it("never shows a raw action code for unknown actions", () => {
		const [change] = toRecentChanges([log("something_new")])

		expect(change?.title).toBe("Perubahan lain")
		expect(change?.icon).toBeDefined()
	})
})
