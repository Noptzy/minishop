import {
	ALL_RATINGS,
	fromRatingValue,
	selectedPresetId,
	toPriceLabel,
	toPriceOptions,
	toPricePillLabel,
	toRatingOptions,
	toRatingPillLabel,
	toRatingValue,
} from "@web/routes/_store/produk/_hooks/to-filter-options"
import { describe, expect, it } from "vitest"

describe("toPriceLabel", () => {
	it("describes a bounded, a capped and a floored range", () => {
		expect(toPriceLabel({ min: 100_000, max: 250_000 })).toContain("-")
		expect(toPriceLabel({ max: 100_000 })).toMatch(/^Di bawah/)
		expect(toPriceLabel({ min: 1_000_000 })).toMatch(/^Di atas/)
	})

	it("falls back to the plain name when nothing is set", () => {
		expect(toPriceLabel({})).toBe("Harga")
	})

	it("treats zero as a real bound", () => {
		expect(toPriceLabel({ min: 0 })).toMatch(/^Di atas/)
		expect(toPriceLabel({ max: 0 })).toMatch(/^Di bawah/)
	})
})

describe("toPriceOptions", () => {
	it("has one option per preset with a range and a label", () => {
		const options = toPriceOptions()
		expect(options.length).toBeGreaterThanOrEqual(4)
		for (const option of options) {
			expect(option.label.length).toBeGreaterThan(0)
			expect(option.range.min !== undefined || option.range.max !== undefined).toBe(true)
		}
	})

	it("never repeats an id", () => {
		const ids = toPriceOptions().map((option) => option.id)
		expect(new Set(ids).size).toBe(ids.length)
	})
})

describe("rating options", () => {
	it("lists all ratings first and then each threshold", () => {
		const options = toRatingOptions()
		expect(options[0]).toMatchObject({ id: ALL_RATINGS })
		expect(options.slice(1).map((option) => option.id)).toEqual(["4", "3", "2"])
	})

	it("round-trips a threshold through its radio value", () => {
		expect(fromRatingValue(toRatingValue(4))).toBe(4)
		expect(toRatingValue(undefined)).toBe(ALL_RATINGS)
	})

	it("refuses values that are not offered", () => {
		expect(fromRatingValue(ALL_RATINGS)).toBeUndefined()
		expect(fromRatingValue("5")).toBeUndefined()
		expect(fromRatingValue("")).toBeUndefined()
		expect(fromRatingValue("4; DROP")).toBeUndefined()
	})

	it("labels the pill with the threshold only when one is chosen", () => {
		expect(toRatingPillLabel(undefined)).toBe("Rating")
		expect(toRatingPillLabel(4)).toContain("4")
	})
})

describe("price pill and preset selection", () => {
	it("shows the plain name until a range exists", () => {
		expect(toPricePillLabel({})).toBe("Harga")
		expect(toPricePillLabel({ max: 100_000 })).toMatch(/^Di bawah/)
	})

	it("selects a preset only on an exact match", () => {
		expect(selectedPresetId({ max: 100_000 })).toBe("under-100")
		expect(selectedPresetId({ min: 100_000, max: 250_001 })).toBeUndefined()
		expect(selectedPresetId({})).toBeUndefined()
	})
})
