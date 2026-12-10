import { buildRings } from "@web/components/ui/charts/ring-geometry"
import { describe, expect, it } from "vitest"

const options = { size: 144, stroke: 12, gap: 6 }
const segments = (...values: number[]) =>
	values.map((value, index) => ({
		id: `s${index}`,
		value,
		tone: "primary" as const,
		tip: { title: `s${index}`, value: String(value) },
	}))

describe("buildRings", () => {
	it("places the rings inside each other, outermost first, without leaving the box", () => {
		const rings = buildRings(segments(1, 1, 1), options)

		expect(rings.map((ring) => ring.radius)).toEqual([66, 48, 30])
		expect(Math.max(...rings.map((ring) => ring.radius)) + options.stroke / 2).toBeLessThanOrEqual(
			72,
		)
	})

	it("fills each ring by its share of the total", () => {
		const [first, second] = buildRings(segments(3, 1), options)

		expect(first?.fraction).toBe(0.75)
		expect(second?.fraction).toBe(0.25)
		expect(first?.dash).toBeCloseTo((first?.circumference ?? 0) * 0.75)
	})

	it("fills a ring completely when it is the only share", () => {
		expect(buildRings(segments(5, 0, 0), options)[0]?.fraction).toBe(1)
	})

	it("draws empty rings, not NaN, when the total is zero", () => {
		const rings = buildRings(segments(0, 0, 0), options)

		expect(rings.every((ring) => ring.dash === 0 && ring.fraction === 0)).toBe(true)
	})

	it("treats a negative value as empty", () => {
		expect(buildRings(segments(-4, 4), options)[0]?.fraction).toBe(0)
	})

	it("never gives a ring a negative radius when there are too many rings for the box", () => {
		const rings = buildRings(segments(1, 1, 1, 1, 1, 1, 1, 1), options)

		expect(rings.every((ring) => ring.radius >= 0)).toBe(true)
	})

	it("returns nothing for no segments", () => {
		expect(buildRings([], options)).toEqual([])
	})
})
