import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { FunnelChart } from "@web/components/ui/charts/funnel-chart"
import { Heatmap } from "@web/components/ui/charts/heatmap"
import { describe, expect, it } from "vitest"

describe("Heatmap", () => {
	const props = {
		columns: [
			{ id: "0", label: "00" },
			{ id: "1", label: "04" },
		],
		rows: [
			{
				id: "1",
				label: "Sen",
				cells: [
					{
						id: "1-0",
						level: 0,
						label: "Senin pukul 00.00–04.00: 0 pesanan",
						tip: { title: "Senin pukul 00.00–04.00", value: "0 pesanan" },
					},
					{
						id: "1-1",
						level: 4,
						label: "Senin pukul 04.00–08.00: 9 pesanan",
						tip: { title: "Senin pukul 04.00–08.00", value: "9 pesanan" },
					},
				],
			},
		],
		label: "Peta panas",
		lessLabel: "Sedikit",
		moreLabel: "Banyak",
		tone: "accent" as const,
	}

	it("describes every cell, so the colour is never the only signal", () => {
		render(<Heatmap {...props} />)

		expect(
			screen.getByRole("img", { name: "Senin pukul 04.00–08.00: 9 pesanan" }),
		).toBeInTheDocument()
		expect(
			screen.getByRole("img", { name: "Senin pukul 00.00–04.00: 0 pesanan" }),
		).toBeInTheDocument()
	})

	it("is one labelled figure with its legend and axis labels", () => {
		render(<Heatmap {...props} />)

		expect(screen.getByRole("figure", { name: "Peta panas" })).toBeInTheDocument()
		expect(screen.getByText("Sedikit")).toBeInTheDocument()
		expect(screen.getByText("Banyak")).toBeInTheDocument()
		expect(screen.getByText("Sen")).toBeInTheDocument()
		expect(screen.getByText("04")).toBeInTheDocument()
	})

	it("shows a tooltip with the day and the count while a cell is hovered, and hides it after", async () => {
		const user = userEvent.setup()
		render(<Heatmap {...props} />)

		await user.hover(screen.getByRole("img", { name: "Senin pukul 04.00–08.00: 9 pesanan" }))

		const tooltip = screen.getByRole("tooltip")
		expect(tooltip).toHaveTextContent("Senin pukul 04.00–08.00")
		expect(tooltip).toHaveTextContent("9 pesanan")

		await user.unhover(screen.getByRole("img", { name: "Senin pukul 04.00–08.00: 9 pesanan" }))
		expect(screen.queryByRole("tooltip")).not.toBeInTheDocument()
	})

	it("does not use the slow browser tooltip, which would double the custom one", () => {
		render(<Heatmap {...props} />)

		expect(
			screen.getByRole("img", { name: "Senin pukul 04.00–08.00: 9 pesanan" }),
		).not.toHaveAttribute("title")
	})

	it("keeps a cell without a tooltip quiet instead of crashing on hover", async () => {
		const user = userEvent.setup()
		const cells = [{ id: "x", level: 1, label: "tanpa tip" }]
		render(<Heatmap {...props} rows={[{ id: "1", label: "Sen", cells }]} />)

		await user.hover(screen.getByRole("img", { name: "tanpa tip" }))

		expect(screen.queryByRole("tooltip")).not.toBeInTheDocument()
	})

	it("tints with the requested ramp and rings the highlighted day", () => {
		const cells = [{ id: "x", level: 2, label: "hari ini", isHighlighted: true }]
		const { container } = render(
			<Heatmap {...props} tone="purple" rows={[{ id: "1", label: "Sen", cells }]} />,
		)

		expect(container.querySelector("figure")).toHaveClass("heatmap-purple")
		expect(screen.getByRole("img", { name: "hari ini" })).toHaveClass("ring-2")
	})

	it("keeps blank days out of the accessibility tree", () => {
		const cells = [
			{ id: "a", level: 0, label: "", isBlank: true },
			{ id: "b", level: 1, label: "ada" },
		]
		render(<Heatmap {...props} rows={[{ id: "1", label: "Sen", cells }]} />)

		expect(screen.getAllByRole("img")).toHaveLength(1)
	})

	it("falls back to the quiet colour for an unknown level instead of crashing", () => {
		const cells = [{ id: "x", level: 99, label: "aneh" }]

		render(<Heatmap {...props} rows={[{ id: "1", label: "Sen", cells }]} />)

		expect(screen.getByRole("img", { name: "aneh" })).toHaveClass("bg-(--color-heatmap-0)")
	})
})

describe("FunnelChart", () => {
	it("lists the stages in order with their counts and conversions", () => {
		render(
			<FunnelChart
				label="Corong"
				stages={[
					{
						id: "a",
						label: "Produk aktif",
						countLabel: "10",
						widthPercent: 100,
						conversionLabel: null,
					},
					{
						id: "b",
						label: "Masih ada stok",
						countLabel: "8",
						widthPercent: 80,
						conversionLabel: "80% dari tahap sebelumnya",
					},
				]}
			/>,
		)

		const items = screen.getAllByRole("listitem")
		expect(items).toHaveLength(3)
		expect(items[0]).toHaveTextContent("Produk aktif")
		expect(items[1]).toHaveTextContent("80% dari tahap sebelumnya")
		expect(items[2]).toHaveTextContent("Masih ada stok")
		expect(screen.getByRole("list", { name: "Corong" })).toBeInTheDocument()
	})

	it("keeps a very long stage name from breaking the row", () => {
		const label = "Produk ".repeat(40)

		render(
			<FunnelChart
				label="Corong"
				stages={[{ id: "a", label, countLabel: "1", widthPercent: 100, conversionLabel: null }]}
			/>,
		)

		expect(screen.getByText(label.trim())).toHaveClass("truncate")
	})

	it("renders nothing but an empty list for no stages", () => {
		render(<FunnelChart label="Corong" stages={[]} />)

		expect(screen.queryAllByRole("listitem")).toHaveLength(0)
	})
})
