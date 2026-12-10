import { render, screen, within } from "@testing-library/react"
import { BarList, type TBarListRow } from "@web/components/ui/charts/bar-list"
import { describe, expect, it } from "vitest"

const rows: TBarListRow[] = [
	{
		id: "a",
		label: "Kaos Katun",
		valueLabel: "Rp 510.000",
		value: 510_000,
		tone: 0,
		imageUrl: null,
	},
	{ id: "b", label: "Jaket Bomber", valueLabel: "Rp 0", value: 0, tone: 1, caption: "Fashion" },
]

describe("BarList", () => {
	it("ranks rows and shows each label with its value", () => {
		render(<BarList rows={rows} label="Produk terlaris" />)

		const items = within(screen.getByRole("list", { name: "Produk terlaris" })).getAllByRole(
			"listitem",
		)
		expect(items).toHaveLength(2)
		expect(items[0]).toHaveTextContent("1Kaos KatunRp 510.000")
		expect(items[1]).toHaveTextContent("Fashion")
	})

	it("lets the caller turn a label into a link", () => {
		render(
			<BarList
				rows={rows}
				label="Produk terlaris"
				renderLabel={(row) => <a href={`/products/${row.id}`}>{row.label}</a>}
			/>,
		)

		expect(screen.getByRole("link", { name: "Kaos Katun" })).toHaveAttribute("href", "/products/a")
		expect(screen.getByRole("link", { name: "Jaket Bomber" })).toHaveAttribute(
			"href",
			"/products/b",
		)
	})

	it("renders nothing to rank for an empty list", () => {
		render(<BarList rows={[]} label="Kosong" />)

		expect(screen.queryAllByRole("listitem")).toHaveLength(0)
	})
})
