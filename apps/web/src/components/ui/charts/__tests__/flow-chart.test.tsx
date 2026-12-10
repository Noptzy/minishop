import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { FlowChart, type TFlowView } from "@web/components/ui/charts/flow-chart"
import { describe, expect, it } from "vitest"

const view: TFlowView = {
	sources: [
		{
			id: "c1",
			label: "Elektronik",
			caption: "Rp 15 jt",
			top: 10,
			height: 80,
			tone: 0,
			tip: { title: "Elektronik", value: "Rp 15.000.000" },
		},
	],
	targets: [
		{
			id: "p1",
			label: "Smartwatch Fit Series 3 Edisi Panjang",
			caption: "Rp 9 jt · 60%",
			top: 0,
			height: 55,
			tone: 0,
			tip: { title: "Smartwatch Fit Series 3 Edisi Panjang", value: "Rp 9.000.000" },
		},
		{
			id: "other",
			label: "Produk lain",
			caption: "Rp 6 jt · 40%",
			top: 60,
			height: 40,
			tone: -1,
			tip: { title: "Produk lain", value: "Rp 6.000.000" },
		},
	],
	links: [
		{
			id: "c1-p1",
			path: "M0 10 C50 10 50 0 100 0 L100 55 Z",
			tone: 0,
			tip: { title: "Elektronik ke Smartwatch", value: "Rp 9.000.000 (60%)" },
		},
		{
			id: "c1-other",
			path: "M0 65 C50 65 50 60 100 60 L100 100 Z",
			tone: 0,
			tip: { title: "Elektronik ke Produk lain", value: "Rp 6.000.000 (40%)" },
		},
	],
	groups: [
		{
			id: "c1",
			label: "Elektronik",
			amountLabel: "Rp 15 jt",
			tone: 0,
			items: [
				{
					id: "p1",
					label: "Smartwatch Fit Series 3 Edisi Panjang",
					amountLabel: "Rp 9 jt",
					widthPercent: 60,
				},
				{ id: "other", label: "Produk lain", amountLabel: "Rp 6 jt", widthPercent: 40 },
			],
		},
	],
}

const props = {
	view,
	label: "Aliran pendapatan",
	sourceHeading: "Kategori",
	targetHeading: "Produk",
}

describe("FlowChart", () => {
	it("draws one tinted ribbon per link and no browser tooltip to double the custom one", () => {
		const { container } = render(<FlowChart {...props} />)

		const ribbons = container.querySelectorAll("path")
		expect(ribbons).toHaveLength(2)
		expect(ribbons[0]).toHaveClass("fill-chart-6/35")
		expect(container.querySelectorAll("title")).toHaveLength(0)
	})

	it("names a ribbon with where it goes and how much it carries while hovered, then hides it", async () => {
		const user = userEvent.setup()
		const { container } = render(<FlowChart {...props} />)
		const ribbon = container.querySelector("path") as Element

		await user.hover(ribbon)
		expect(screen.getByRole("tooltip")).toHaveTextContent("Elektronik ke Smartwatch")
		expect(screen.getByRole("tooltip")).toHaveTextContent("Rp 9.000.000 (60%)")

		await user.unhover(ribbon)
		expect(screen.queryByRole("tooltip")).not.toBeInTheDocument()
	})

	it("dims only the other ribbons while one is hovered, so the hovered one stands out", () => {
		const { container } = render(<FlowChart {...props} />)
		const classes = container.querySelector("svg")?.getAttribute("class") ?? ""

		expect(classes).toContain("[&:has(path:hover)_path:not(:hover)]:opacity-25")
		expect(classes).not.toMatch(/\[&:has\(path:hover\)_path\]/)
		expect(classes).not.toContain("[&_path:hover]:opacity-100")
	})

	it("labels both columns and keeps a long product name whole for truncation", () => {
		render(<FlowChart {...props} />)

		const chart = screen.getByRole("img", { name: "Aliran pendapatan" })
		expect(within(chart).getByText("Elektronik")).toBeInTheDocument()
		expect(within(chart).getByText("Smartwatch Fit Series 3 Edisi Panjang")).toHaveClass("truncate")
		expect(screen.getAllByText("Kategori")).toHaveLength(1)
	})

	it("paints other products in the neutral tone", () => {
		const { container } = render(<FlowChart {...props} />)

		expect(container.querySelectorAll(".bg-chart-neutral")).not.toHaveLength(0)
	})

	it("offers a stacked list of each category for small screens", () => {
		render(<FlowChart {...props} />)

		const list = screen.getByRole("list", { name: "Aliran pendapatan" })
		expect(within(list).getAllByRole("listitem")).toHaveLength(3)
		expect(within(list).getByText("Rp 15 jt")).toBeInTheDocument()
	})

	it("renders an empty chart for an empty view without crashing", () => {
		const { container } = render(
			<FlowChart {...props} view={{ sources: [], targets: [], links: [], groups: [] }} />,
		)

		expect(container.querySelectorAll("path")).toHaveLength(0)
	})
})
