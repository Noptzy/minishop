import { runTour, stopTour } from "@web/libs/tour/run-tour"
import type { TTour } from "@web/libs/tour/tour-types"
import { beforeEach, describe, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({
	drive: vi.fn(),
	destroy: vi.fn(),
	config: undefined as undefined | Record<string, unknown>,
}))

vi.mock("driver.js", () => ({
	driver: (config: Record<string, unknown>) => {
		mocks.config = config
		return { drive: mocks.drive, destroy: mocks.destroy }
	},
}))

const tour: TTour = {
	id: "t",
	route: "/dashboard",
	permission: "dashboard.view" as TTour["permission"],
	title: () => "Judul",
	description: () => "Isi",
	keywords: () => "kata",
	steps: [
		{ target: '[data-tour="a"]', title: () => "A", description: () => "Satu", side: "right" },
		{ target: '[data-tour="b"]', title: () => "B", description: () => "Dua" },
	],
}

beforeEach(() => {
	document.body.innerHTML = ""
	mocks.drive.mockReset()
	mocks.destroy.mockReset()
	mocks.config = undefined
	stopTour()
	mocks.destroy.mockReset()
})

describe("runTour", () => {
	it("does not start when none of the steps are on the page", () => {
		expect(runTour(tour)).toBe(false)
		expect(mocks.drive).not.toHaveBeenCalled()
	})

	it("starts with only the steps that exist and keeps their copy", () => {
		document.body.innerHTML = '<i data-tour="b"></i>'

		expect(runTour(tour)).toBe(true)
		expect(mocks.drive).toHaveBeenCalledOnce()
		const steps = mocks.config?.steps as { element: string; popover: { title: string } }[]
		expect(steps).toHaveLength(1)
		expect(steps[0]).toMatchObject({ element: '[data-tour="b"]', popover: { title: "B" } })
	})

	it("uses Indonesian button labels and a progress text with driver placeholders", () => {
		document.body.innerHTML = '<i data-tour="a"></i>'

		runTour(tour)

		expect(mocks.config).toMatchObject({
			nextBtnText: "Lanjut",
			prevBtnText: "Kembali",
			doneBtnText: "Selesai",
			progressText: "Langkah {{current}} dari {{total}}",
			popoverClass: "minishop-tour",
		})
	})

	it("closes the previous tour before starting another", () => {
		document.body.innerHTML = '<i data-tour="a"></i>'

		runTour(tour)
		runTour(tour)

		expect(mocks.destroy).toHaveBeenCalledOnce()
	})
})

describe("stopTour", () => {
	it("does nothing when no tour is running", () => {
		stopTour()

		expect(mocks.destroy).not.toHaveBeenCalled()
	})

	it("closes the running tour once", () => {
		document.body.innerHTML = '<i data-tour="a"></i>'
		runTour(tour)

		stopTour()
		stopTour()

		expect(mocks.destroy).toHaveBeenCalledOnce()
	})
})
