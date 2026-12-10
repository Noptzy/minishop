import { toRange } from "@web/routes/_authenticated/dashboard/_hooks/use-dashboard-range"
import { describe, expect, it } from "vitest"

describe("toRange", () => {
	it("accepts the three published ranges", () => {
		expect(toRange("7d")).toBe("7d")
		expect(toRange("30d")).toBe("30d")
		expect(toRange("90d")).toBe("90d")
	})

	it("falls back to thirty days for anything else", () => {
		for (const key of ["", "1d", "365d", "30", "30D", " 30d"]) {
			expect(toRange(key)).toBe("30d")
		}
	})
})
