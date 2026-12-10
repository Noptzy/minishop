import { dashboardFixture } from "@web/routes/_authenticated/dashboard/_hooks/__tests__/fixtures"
import { toCategoryShare } from "@web/routes/_authenticated/dashboard/_hooks/to-category-share"
import { describe, expect, it } from "vitest"

describe("toCategoryShare", () => {
	it("shows each category with its share and the shares add up to 100", () => {
		const share = toCategoryShare(dashboardFixture())
		const percents = share.rows.map((row) => Number.parseInt(row.percentLabel, 10))

		expect(share.rows.map((row) => row.name)).toEqual(["Fashion", "Elektronik", "Olahraga"])
		expect(percents.reduce((sum, value) => sum + value, 0)).toBe(100)
		expect(percents[0]).toBeGreaterThan(percents[1] ?? 0)
	})

	it("keeps colours stable by order and names the biggest category", () => {
		const share = toCategoryShare(dashboardFixture())

		expect(share.rows.map((row) => row.tone)).toEqual([0, 1, 2])
		expect(share.topName).toBe("Fashion")
		expect(share.tips[0]?.title).toBe("Fashion")
		expect(share.tips[0]?.value).toContain("(67%)")
	})

	it("reports empty when nothing sold", () => {
		const share = toCategoryShare(dashboardFixture({ categories: [] }))

		expect(share.isEmpty).toBe(true)
		expect(share.values).toEqual([])
	})

	it("never divides by zero when revenue is zero", () => {
		const share = toCategoryShare(
			dashboardFixture({
				categories: [{ categoryId: "c", name: "Kosong", quantity: 0, revenue: 0 }],
			}),
		)

		expect(share.rows[0]?.percentLabel).toBe("0%")
		expect(share.isEmpty).toBe(true)
	})

	it("keeps very long category names intact for truncation in the UI", () => {
		const name = "K".repeat(200)
		const share = toCategoryShare(
			dashboardFixture({ categories: [{ categoryId: "c", name, quantity: 1, revenue: 10 }] }),
		)

		expect(share.rows[0]?.name).toBe(name)
	})
})
