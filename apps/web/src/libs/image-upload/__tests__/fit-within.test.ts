import { fitWithin } from "@web/libs/image-upload/fit-within"
import { describe, expect, it } from "vitest"

describe("fitWithin", () => {
	it("keeps a picture that already fits", () => {
		const size = { width: 800, height: 600 }

		expect(fitWithin(size, 1600)).toBe(size)
	})

	it("keeps a picture whose longest edge is exactly the limit", () => {
		expect(fitWithin({ width: 1600, height: 900 }, 1600)).toEqual({ width: 1600, height: 900 })
	})

	it("shrinks a landscape picture by its width and keeps the ratio", () => {
		expect(fitWithin({ width: 3200, height: 1600 }, 1600)).toEqual({ width: 1600, height: 800 })
	})

	it("shrinks a portrait picture by its height and keeps the ratio", () => {
		expect(fitWithin({ width: 1000, height: 4000 }, 1600)).toEqual({ width: 400, height: 1600 })
	})

	it("shrinks a square picture one pixel over the limit", () => {
		expect(fitWithin({ width: 1601, height: 1601 }, 1600)).toEqual({ width: 1600, height: 1600 })
	})

	it("never collapses the short edge of an extreme panorama to zero", () => {
		expect(fitWithin({ width: 100_000, height: 10 }, 1600)).toEqual({ width: 1600, height: 1 })
	})
})
