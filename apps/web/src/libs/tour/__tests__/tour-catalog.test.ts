import { findTour, TOURS } from "@web/libs/tour/tour-catalog"
import { TOUR_TARGET, tourSelector } from "@web/libs/tour/tour-target"
import { describe, expect, it } from "vitest"

const KNOWN_SELECTORS = new Set(Object.values(TOUR_TARGET).map(tourSelector))

describe("TOURS", () => {
	it("has unique ids and finds each tour by id", () => {
		const ids = TOURS.map((tour) => tour.id)

		expect(new Set(ids).size).toBe(ids.length)
		for (const tour of TOURS) expect(findTour(tour.id)).toBe(tour)
	})

	it("returns nothing for an unknown id", () => {
		expect(findTour("tidak-ada")).toBeUndefined()
		expect(findTour("")).toBeUndefined()
	})

	it("gives every tour readable copy and at least one step", () => {
		for (const tour of TOURS) {
			expect(tour.title().length).toBeGreaterThan(0)
			expect(tour.description().length).toBeGreaterThan(0)
			expect(tour.keywords().length).toBeGreaterThan(0)
			expect(tour.steps.length).toBeGreaterThan(0)
		}
	})

	it("points every step at a known anchor and never twice in one tour", () => {
		for (const tour of TOURS) {
			const targets = tour.steps.map((step) => step.target)

			expect(new Set(targets).size).toBe(targets.length)
			for (const target of targets) expect(KNOWN_SELECTORS.has(target)).toBe(true)
		}
	})

	it("writes plain text that cannot inject markup into the popover", () => {
		for (const tour of TOURS) {
			for (const step of tour.steps) {
				expect(step.title()).not.toMatch(/[<>]/)
				expect(step.description()).not.toMatch(/[<>]/)
			}
		}
	})
})
