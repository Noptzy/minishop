import { render, screen } from "@testing-library/react"
import { ZoomLens } from "@web/components/store/zoom-lens"
import { describe, expect, it } from "vitest"

describe("ZoomLens", () => {
	it("shows the current photo magnified and stays out of the way of clicks and screen readers", () => {
		render(<ZoomLens src="https://shop.test/a.webp" />)

		const lens = screen.getByTestId("zoom-lens")
		expect(lens.style.backgroundImage).toContain("https://shop.test/a.webp")
		expect(lens).toHaveAttribute("aria-hidden", "true")
		expect(lens).toHaveClass("pointer-events-none")
	})

	it("starts hidden and only appears on hover", () => {
		render(<ZoomLens src="x" />)

		expect(screen.getByTestId("zoom-lens")).toHaveClass("opacity-0", "group-hover/lens:opacity-100")
	})

	it("does not break on an empty source", () => {
		render(<ZoomLens src="" />)

		expect(screen.getByTestId("zoom-lens")).toBeInTheDocument()
	})
})
