import { render, screen } from "@testing-library/react"
import { ColumnChart } from "@web/components/ui/charts/column-chart"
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
					{ id: "1-0", level: 0, label: "Senin pukul 00.00–04.00: 0 pesanan" },
					{ id: "1-1", level: 4, label: "Senin pukul 04.00–08.00: 9 pesanan" },
				],
			},
		],
		label: "Peta panas",
		lessLabel: "Sedikit",
		moreLabel: "Banyak",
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

	it("falls back to the quiet colour for an unknown level instead of crashing", () => {
		const cells = [{ id: "x", level: 99, label: "aneh" }]

		render(<Heatmap {...props} rows={[{ id: "1", label: "Sen", cells }]} />)

		expect(screen.getByRole("img", { name: "aneh" })).toHaveClass("bg-background-tertiary-default")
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
		expect(items).toHaveLength(2)
		expect(items[0]).toHaveTextContent("Produk aktif")
		expect(items[1]).toHaveTextContent("80% dari tahap sebelumnya")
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

describe("ColumnChart", () => {
	const columns = [
		{
			id: "1",
			label: "1",
			valueLabel: "0",
			heightPercent: 0,
			isTallest: false,
			description: "1 bintang: 0 ulasan",
		},
		{
			id: "5",
			label: "5",
			valueLabel: "7",
			heightPercent: 100,
			isTallest: true,
			description: "5 bintang: 7 ulasan",
		},
	]

	it("describes each column and shows its value and label", () => {
		render(<ColumnChart columns={columns} label="Sebaran bintang" />)

		expect(screen.getByRole("list", { name: "Sebaran bintang" })).toBeInTheDocument()
		expect(screen.getByRole("img", { name: "5 bintang: 7 ulasan" })).toBeInTheDocument()
		expect(screen.getByText("7")).toBeInTheDocument()
	})

	it("gives only the tallest column the strong colour", () => {
		render(<ColumnChart columns={columns} label="Sebaran bintang" />)

		expect(screen.getByRole("img", { name: "5 bintang: 7 ulasan" })).toHaveClass("bg-accent-600")
		expect(screen.getByRole("img", { name: "1 bintang: 0 ulasan" })).toHaveClass("bg-accent-300")
	})
})
