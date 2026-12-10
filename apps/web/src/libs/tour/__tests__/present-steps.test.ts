import { presentSteps } from "@web/libs/tour/present-steps"
import type { TTourStep } from "@web/libs/tour/tour-types"
import { beforeEach, describe, expect, it } from "vitest"

const step = (target: string): TTourStep => ({
	target,
	title: () => target,
	description: () => target,
})

beforeEach(() => {
	document.body.innerHTML = ""
})

describe("presentSteps", () => {
	it("keeps only the steps whose element is on the page, in order", () => {
		document.body.innerHTML = '<i data-tour="a"></i><i data-tour="c"></i>'

		const result = presentSteps([
			step('[data-tour="c"]'),
			step('[data-tour="b"]'),
			step('[data-tour="a"]'),
		])

		expect(result.map((item) => item.target)).toEqual(['[data-tour="c"]', '[data-tour="a"]'])
	})

	it("returns nothing for an empty list or an empty page", () => {
		expect(presentSteps([])).toEqual([])
		expect(presentSteps([step('[data-tour="a"]')])).toEqual([])
	})

	it("only looks inside the root it is given", () => {
		document.body.innerHTML = '<div id="inside"><i data-tour="a"></i></div><i data-tour="b"></i>'
		const root = document.getElementById("inside") as HTMLElement

		const result = presentSteps([step('[data-tour="a"]'), step('[data-tour="b"]')], root)

		expect(result.map((item) => item.target)).toEqual(['[data-tour="a"]'])
	})
})
