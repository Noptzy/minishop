import { relativeDayTime } from "@web/routes/_authenticated/dashboard/_hooks/to-relative-time"
import { describe, expect, it } from "vitest"

const NOW = new Date("2026-12-10T05:00:00Z")

describe("relativeDayTime", () => {
	it("uses the Jakarta calendar day, not the UTC one", () => {
		expect(relativeDayTime("2026-12-09T17:30:00Z", NOW, "long")).toBe("Hari ini, 00.30")
		expect(relativeDayTime("2026-12-09T16:59:00Z", NOW, "long")).toBe("Kemarin, 23.59")
	})

	it("shows only the time or one word in the short style", () => {
		expect(relativeDayTime("2026-12-10T01:05:00Z", NOW, "short")).toBe("08.05")
		expect(relativeDayTime("2026-12-09T01:05:00Z", NOW, "short")).toBe("Kemarin")
	})

	it("falls back to a full date for anything older", () => {
		expect(relativeDayTime("2026-11-01T01:05:00Z", NOW, "long")).toMatch(/1 Nov 2026/)
		expect(relativeDayTime("2026-11-01T01:05:00Z", NOW, "short")).toMatch(/1 Nov 2026/)
	})

	it("returns an empty string for a broken date", () => {
		expect(relativeDayTime("", NOW, "long")).toBe("")
		expect(relativeDayTime("kemarin sore", NOW, "short")).toBe("")
	})
})
