import { fireEvent, render, screen } from "@testing-library/react"
import { moveLens } from "@web/components/store/lens-handler"
import { describe, expect, it } from "vitest"

function renderBox() {
	render(<div data-testid="box" onPointerMove={moveLens} />)
	const box = screen.getByTestId("box")
	box.getBoundingClientRect = () => ({ left: 100, top: 50, width: 400, height: 400 }) as DOMRect
	return box
}

describe("moveLens", () => {
	it("writes the lens position, relative to the picture, for a mouse", () => {
		const box = renderBox()

		fireEvent.pointerMove(box, { pointerType: "mouse", clientX: 300, clientY: 150 })

		expect(box.style.getPropertyValue("--lens-x")).toBe("200px")
		expect(box.style.getPropertyValue("--lens-y")).toBe("100px")
		expect(box.style.getPropertyValue("--lens-bg-width")).toBe("1000px")
	})

	it("ignores touch and pen so scrolling and swiping are untouched", () => {
		const box = renderBox()

		fireEvent.pointerMove(box, { pointerType: "touch", clientX: 300, clientY: 150 })
		fireEvent.pointerMove(box, { pointerType: "pen", clientX: 300, clientY: 150 })

		expect(box.style.getPropertyValue("--lens-x")).toBe("")
	})
})
