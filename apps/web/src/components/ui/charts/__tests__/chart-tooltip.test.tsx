import { render, screen } from "@testing-library/react"
import { ChartTooltip } from "@web/components/ui/charts/chart-tooltip"
import { describe, expect, it } from "vitest"

const placed = {
	title: "Elektronik ke Smartwatch",
	value: "Rp 6.293.000",
	left: 40,
	top: 60,
	flipX: false,
	flipY: false,
}

describe("ChartTooltip", () => {
	it("renders nothing while nothing is hovered", () => {
		render(<ChartTooltip placed={null} />)

		expect(screen.queryByRole("tooltip")).not.toBeInTheDocument()
	})

	it("shows the title and the value at the given spot", () => {
		render(<ChartTooltip placed={placed} />)

		const tooltip = screen.getByRole("tooltip")
		expect(tooltip).toHaveTextContent("Elektronik ke Smartwatch")
		expect(tooltip).toHaveTextContent("Rp 6.293.000")
		expect(tooltip).toHaveStyle({ left: "40px", top: "60px" })
	})

	it("sits on the body so a card with overflow can never cut it off", () => {
		const { container } = render(<ChartTooltip placed={placed} />)

		expect(container).toBeEmptyDOMElement()
		expect(document.body).toContainElement(screen.getByRole("tooltip"))
	})

	it("never takes the pointer, so it cannot flicker under the cursor", () => {
		render(<ChartTooltip placed={placed} />)

		expect(screen.getByRole("tooltip")).toHaveClass("pointer-events-none")
	})

	it("shifts back by its own size when it was flipped", () => {
		render(<ChartTooltip placed={{ ...placed, flipX: true, flipY: true }} />)

		expect(screen.getByRole("tooltip")).toHaveClass("-translate-x-full", "-translate-y-full")
	})

	it("holds a very long title inside its width", () => {
		render(<ChartTooltip placed={{ ...placed, title: "Produk ".repeat(60) }} />)

		expect(screen.getByRole("tooltip")).toHaveClass("max-w-60")
	})
})
