import { placeTip, TIP_MAX_WIDTH } from "@web/components/ui/charts/chart-tip"
import { describe, expect, it } from "vitest"

const tip = { title: "Rabu pukul 12.00–16.00", value: "5 pesanan" }
const screen = { width: 1280, height: 800 }

describe("placeTip", () => {
	it("puts the tooltip just below and to the right of the pointer", () => {
		const placed = placeTip(tip, { x: 100, y: 100 }, screen)

		expect(placed.left).toBeGreaterThan(100)
		expect(placed.top).toBeGreaterThan(100)
		expect(placed.flipX).toBe(false)
		expect(placed.flipY).toBe(false)
	})

	it("keeps the title and the value untouched", () => {
		expect(placeTip(tip, { x: 1, y: 1 }, screen)).toMatchObject(tip)
	})

	it("flips to the left of the pointer near the right edge", () => {
		const placed = placeTip(tip, { x: screen.width - 10, y: 100 }, screen)

		expect(placed.flipX).toBe(true)
		expect(placed.left).toBeLessThan(screen.width - 10)
	})

	it("flips above the pointer near the bottom edge", () => {
		const placed = placeTip(tip, { x: 100, y: screen.height - 10 }, screen)

		expect(placed.flipY).toBe(true)
		expect(placed.top).toBeLessThan(screen.height - 10)
	})

	it("never lets a flipped tooltip start left of the screen, even when the pointer hugs the left edge on a narrow screen", () => {
		const placed = placeTip(tip, { x: 4, y: 50 }, { width: 200, height: 100 })

		expect(placed.flipX).toBe(true)
		expect(placed.flipY).toBe(true)
		expect(placed.left).toBeGreaterThanOrEqual(TIP_MAX_WIDTH)
		expect(placed.top).toBeGreaterThan(0)
	})

	it("returns finite numbers for a zero-sized screen and a pointer outside it", () => {
		const placed = placeTip(tip, { x: -50, y: 9_999 }, { width: 0, height: 0 })

		expect(Number.isFinite(placed.left)).toBe(true)
		expect(Number.isFinite(placed.top)).toBe(true)
	})
})
