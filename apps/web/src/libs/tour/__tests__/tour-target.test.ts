import { TOUR_TARGET, tourAnchor, tourSelector } from "@web/libs/tour/tour-target"
import { describe, expect, it } from "vitest"

describe("tour targets", () => {
	it("builds a selector that matches the anchor of the same target", () => {
		for (const target of Object.values(TOUR_TARGET)) {
			document.body.innerHTML = `<i ${Object.entries(tourAnchor(target))
				.map(([key, value]) => `${key}="${value}"`)
				.join(" ")}></i>`

			expect(document.querySelector(tourSelector(target))).not.toBeNull()
		}
	})

	it("never repeats a target name", () => {
		const names = Object.values(TOUR_TARGET)

		expect(new Set(names).size).toBe(names.length)
	})

	it("does not match a different target", () => {
		document.body.innerHTML = `<i data-tour="${TOUR_TARGET.nav}"></i>`

		expect(document.querySelector(tourSelector(TOUR_TARGET.stats))).toBeNull()
	})
})
