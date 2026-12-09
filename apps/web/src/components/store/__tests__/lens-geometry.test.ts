import { LENS, lensVars } from "@web/components/store/lens-geometry"
import { describe, expect, it } from "vitest"

const box = { width: 400, height: 400 }

describe("lensVars", () => {
	it("centres the magnified area on the cursor", () => {
		const vars = lensVars({ x: 200, y: 100 }, box)

		expect(vars["--lens-x"]).toBe("200px")
		expect(vars["--lens-bg-x"]).toBe(`${LENS.size / 2 - 200 * LENS.zoom}px`)
		expect(vars["--lens-bg-y"]).toBe(`${LENS.size / 2 - 100 * LENS.zoom}px`)
	})

	it("enlarges the picture by the zoom factor", () => {
		const vars = lensVars({ x: 10, y: 10 }, { width: 400, height: 300 })

		expect(vars["--lens-bg-width"]).toBe("1000px")
		expect(vars["--lens-bg-height"]).toBe("750px")
	})

	it("keeps the cursor inside the picture when the pointer is past an edge", () => {
		const vars = lensVars({ x: -50, y: 9999 }, box)

		expect(vars["--lens-x"]).toBe("0px")
		expect(vars["--lens-y"]).toBe("400px")
	})

	it("survives a picture with no size yet", () => {
		const vars = lensVars({ x: 5, y: 5 }, { width: 0, height: 0 })

		expect(vars["--lens-bg-width"]).toBe("0px")
		expect(vars["--lens-x"]).toBe("0px")
	})
})
