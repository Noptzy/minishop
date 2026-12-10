import type { TAuditLog } from "@web/routes/_authenticated/audit/_schema"
import type { TOrder } from "@web/routes/_authenticated/orders/_schema"
import {
	toProductHistoryRow,
	toProductOrderRow,
} from "@web/routes/_authenticated/products/_hooks/to-product-activity"
import { shortId } from "@web/utils"
import { describe, expect, it } from "vitest"

const NOW = new Date("2026-12-10T05:00:00Z")
const plain = (text: string) => text.replace(/\s/g, " ")
const snapshot = (value: Record<string, unknown>) => value as unknown as unknown[]

function order(overrides: Partial<TOrder> = {}): TOrder {
	return {
		id: "01JDORDER000000000000ABCDE",
		customerName: "Budi Santoso",
		customerPhone: "0812",
		total: 255_000,
		itemCount: 3,
		createdAt: "2026-12-10T02:15:00Z",
		...overrides,
	}
}

function log(action: string, overrides: Partial<TAuditLog> = {}): TAuditLog {
	return {
		id: `log-${action}`,
		actorId: "01JDACTOR0000000000000000",
		entityType: "product",
		entityId: "01JDPRODUCT00000000ABCDEFGH",
		action,
		before: null,
		after: null,
		createdAt: "2026-12-08T05:00:00Z",
		...overrides,
	}
}

describe("toProductOrderRow", () => {
	it("names the buyer, the order code, the total and when it came in", () => {
		const row = toProductOrderRow(order(), NOW)

		expect(row.buyer).toBe("Budi Santoso")
		expect(row.code).toBe(`Pesanan #${shortId("01JDORDER000000000000ABCDE")}`)
		expect(row.itemsLabel).toBe("3 barang")
		expect(plain(row.totalLabel)).toBe("Rp 255.000")
		expect(row.timeLabel).toMatch(/^Hari ini/)
	})

	it("copes with a missing item count", () => {
		expect(toProductOrderRow(order({ itemCount: undefined }), NOW).itemsLabel).toBe("0 barang")
	})
})

describe("toProductHistoryRow", () => {
	it("lists which fields an edit changed", () => {
		const row = toProductHistoryRow(
			log("updated", {
				before: snapshot({ name: "Kaos", price: 80_000, stock: 5 }),
				after: snapshot({ name: "Kaos", price: 85_000, stock: 5 }),
			}),
			NOW,
		)

		expect(row.title).toBe("Produk diubah")
		expect(row.tone).toBe("accent")
		expect(row.detail).toBe("Yang diubah: Harga (Rp)")
	})

	it("explains stock changes and keeps create, delete and restore short", () => {
		const stock = toProductHistoryRow(
			log("stock_adjusted", { after: snapshot({ delta: -2, stock: 8 }) }),
			NOW,
		)

		expect(stock.detail).toBe("Stok berubah -2, sekarang 8 pcs")
		expect(toProductHistoryRow(log("created"), NOW).detail).toBe("")
		expect(toProductHistoryRow(log("deleted"), NOW).tone).toBe("danger")
		expect(toProductHistoryRow(log("restored"), NOW).detail).toBe("")
	})

	it("falls back for an unknown action or an edit with nothing readable", () => {
		const unknown = toProductHistoryRow(log("archived"), NOW)
		const silent = toProductHistoryRow(log("updated", { after: snapshot({ version: 4 }) }), NOW)

		expect(unknown.tone).toBe("neutral")
		expect(unknown.title).toBe("Perubahan lain")
		expect(silent.detail).toBe("")
	})
})
