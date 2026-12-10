import {
	toneOfName,
	toRecentChanges,
	toRecentOrders,
} from "@web/routes/_authenticated/dashboard/_hooks/to-recent"
import type {
	TDashboardAuditLog,
	TDashboardOrder,
} from "@web/routes/_authenticated/dashboard/_schema"
import { shortId } from "@web/utils"
import { describe, expect, it } from "vitest"

const NOW = new Date("2026-12-10T05:00:00Z")

function log(action: string, overrides: Partial<TDashboardAuditLog> = {}): TDashboardAuditLog {
	return {
		id: `log-${action}`,
		actorId: "01JDACTOR0000000000000000",
		entityType: "product",
		entityId: "01JDPRODUCT00000000ABCDEFGH",
		action,
		before: null,
		after: null,
		createdAt: "2026-12-10T05:00:00Z",
		...overrides,
	}
}

function order(overrides: Partial<TDashboardOrder> = {}): TDashboardOrder {
	return {
		id: "01JDORDER000000000000ABCDE",
		customerName: "Budi Santoso",
		customerPhone: "0812",
		total: 250_000,
		itemCount: 3,
		firstItemName: "Kaos Katun Premium Polos",
		firstItemImageUrl: "https://cdn.example.com/kaos-1.webp",
		createdAt: "2026-12-09T23:21:00Z",
		...overrides,
	}
}

const plain = (text: string) => text.replace(/\s/g, " ")
const snapshot = (value: Record<string, unknown>) => value as unknown as unknown[]

describe("toRecentOrders", () => {
	it("leads with the first product, its photo, the buyer and the total", () => {
		const [row] = toRecentOrders([order()], NOW)

		expect(row?.title).toBe("Kaos Katun Premium Polos")
		expect(row?.imageUrl).toBe("https://cdn.example.com/kaos-1.webp")
		expect(row?.meta).toBe(`#${shortId("01JDORDER000000000000ABCDE")} · 3 barang`)
		expect(plain(row?.mobileMeta ?? "")).toBe("Rp 250.000 · Budi Santoso")
		expect(row?.initials).toBe("BS")
		expect(plain(row?.total ?? "")).toBe("Rp 250.000")
	})

	it("says today or yesterday in Jakarta time instead of a date", () => {
		const [today] = toRecentOrders([order({ createdAt: "2026-12-09T23:21:00Z" })], NOW)
		const [yesterday] = toRecentOrders([order({ createdAt: "2026-12-09T07:05:00Z" })], NOW)
		const [older] = toRecentOrders([order({ createdAt: "2026-12-01T07:05:00Z" })], NOW)

		expect(today?.time).toBe("Hari ini, 06.21")
		expect(yesterday?.time).toBe("Kemarin, 14.05")
		expect(older?.time).toMatch(/1 Des 2026/)
	})

	it("falls back to the order code when there is no item or photo", () => {
		const [row] = toRecentOrders(
			[order({ firstItemName: null, firstItemImageUrl: null, itemCount: undefined })],
			NOW,
		)

		expect(row?.title).toBe(`Pesanan ${shortId("01JDORDER000000000000ABCDE")}`)
		expect(row?.imageUrl).toBeNull()
		expect(row?.meta).toContain("0 barang")
		expect(toRecentOrders([], NOW)).toEqual([])
	})

	it("keeps an empty name and a broken date from crashing the row", () => {
		const [row] = toRecentOrders([order({ customerName: "", createdAt: "bukan tanggal" })], NOW)

		expect(row?.initials).toBe("")
		expect(row?.time).toBe("")
		expect(row?.tone).toBeGreaterThanOrEqual(0)
	})
})

describe("toneOfName", () => {
	it("gives the same buyer the same color and stays inside the palette", () => {
		expect(toneOfName("Budi Santoso")).toBe(toneOfName("Budi Santoso"))
		for (const name of ["", "A", "Ŝ😀", "x".repeat(500)]) {
			expect(toneOfName(name)).toBeGreaterThanOrEqual(0)
			expect(toneOfName(name)).toBeLessThan(8)
		}
	})
})

describe("toRecentChanges", () => {
	it.each([
		["created", "Produk ditambahkan", "success"],
		["updated", "Produk diubah", "accent"],
		["deleted", "Produk dihapus", "danger"],
		["restored", "Produk dipulihkan", "info"],
		["stock_adjusted", "Stok diatur", "info"],
	])("names %s in Indonesian with its own tone", (action, title, tone) => {
		const [change] = toRecentChanges([log(action)], NOW)

		expect(change?.title).toBe(title)
		expect(change?.tone).toBe(tone)
	})

	it("names the product and what changed", () => {
		const [stock] = toRecentChanges(
			[log("stock_adjusted", { after: snapshot({ stock: 1000, delta: 1000 }) })],
			NOW,
		)
		const [edited] = toRecentChanges(
			[
				log("updated", {
					before: snapshot({ name: "Jaket Bomber", imageUrls: [] }),
					after: snapshot({ name: "Jaket Bomber", imageUrls: ["a.webp"] }),
				}),
			],
			NOW,
		)
		const [created] = toRecentChanges(
			[log("created", { after: snapshot({ name: "Termos 750 ml" }) })],
			NOW,
		)

		expect(stock?.detail).toBe(`Produk ${shortId("01JDPRODUCT00000000ABCDEFGH")} · +1.000 barang`)
		expect(edited?.detail).toBe("Jaket Bomber · Foto produk")
		expect(created?.detail).toBe("Termos 750 ml")
	})

	it("shows only the time for today and a word for yesterday", () => {
		const [today] = toRecentChanges([log("created", { createdAt: "2026-12-09T23:33:00Z" })], NOW)
		const [yesterday] = toRecentChanges(
			[log("created", { createdAt: "2026-12-09T16:57:00Z" })],
			NOW,
		)

		expect(today?.time).toBe("06.33")
		expect(yesterday?.time).toBe("Kemarin")
	})

	it("never shows a raw action code for unknown actions", () => {
		const [change] = toRecentChanges([log("something_new")], NOW)

		expect(change?.title).toBe("Perubahan lain")
		expect(change?.tone).toBe("neutral")
		expect(change?.icon).toBeDefined()
		expect(change?.detail).toBe(`Produk ${shortId("01JDPRODUCT00000000ABCDEFGH")}`)
	})
})
