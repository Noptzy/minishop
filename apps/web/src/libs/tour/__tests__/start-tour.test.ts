import { startTour } from "@web/libs/tour/start-tour"
import type { TTour } from "@web/libs/tour/tour-types"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const run = vi.hoisted(() => vi.fn())

vi.mock("@web/libs/tour/run-tour", () => ({ runTour: run }))

const tour: TTour = {
	id: "t",
	route: "/products",
	permission: "products.list" as TTour["permission"],
	title: () => "Judul",
	description: () => "Isi",
	keywords: () => "kata",
	steps: [{ target: '[data-tour="a"]', title: () => "A", description: () => "Satu" }],
}

beforeEach(() => {
	vi.useFakeTimers()
	document.body.innerHTML = ""
	run.mockReset()
	run.mockReturnValue(true)
})
afterEach(() => {
	vi.useRealTimers()
})

describe("startTour", () => {
	it("stays on the page when already on the tour route", async () => {
		document.body.innerHTML = '<i data-tour="a"></i>'
		const goTo = vi.fn()

		const pending = startTour(tour, { currentPath: "/products", goTo })
		await vi.advanceTimersByTimeAsync(500)

		await expect(pending).resolves.toBe(true)
		expect(goTo).not.toHaveBeenCalled()
		expect(run).toHaveBeenCalledWith(tour)
	})

	it("goes to the tour route first when on another page", async () => {
		document.body.innerHTML = '<i data-tour="a"></i>'
		const goTo = vi.fn()

		const pending = startTour(tour, { currentPath: "/dashboard", goTo })
		await vi.advanceTimersByTimeAsync(500)
		await pending

		expect(goTo).toHaveBeenCalledWith("/products")
	})

	it("waits for a slow page to render before starting", async () => {
		const pending = startTour(tour, { currentPath: "/products", goTo: vi.fn() })

		await vi.advanceTimersByTimeAsync(1000)
		document.body.innerHTML = '<i data-tour="a"></i>'
		await vi.advanceTimersByTimeAsync(500)

		await expect(pending).resolves.toBe(true)
	})

	it("reports failure without starting when no anchor ever appears", async () => {
		const pending = startTour(tour, { currentPath: "/products", goTo: vi.fn() })

		await vi.advanceTimersByTimeAsync(5000)

		await expect(pending).resolves.toBe(false)
		expect(run).not.toHaveBeenCalled()
	})

	it("reports failure when the runner refuses to start", async () => {
		document.body.innerHTML = '<i data-tour="a"></i>'
		run.mockReturnValue(false)

		const pending = startTour(tour, { currentPath: "/products", goTo: vi.fn() })
		await vi.advanceTimersByTimeAsync(500)

		await expect(pending).resolves.toBe(false)
	})

	it("reports failure for a tour without steps", async () => {
		const pending = startTour({ ...tour, steps: [] }, { currentPath: "/products", goTo: vi.fn() })
		await vi.advanceTimersByTimeAsync(500)

		await expect(pending).resolves.toBe(false)
	})
})
