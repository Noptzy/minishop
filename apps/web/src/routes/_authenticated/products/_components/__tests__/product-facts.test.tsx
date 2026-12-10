import { render, screen } from "@testing-library/react"
import { ProductFacts } from "@web/routes/_authenticated/products/_components/product-facts"
import { FACT_TONE } from "@web/routes/_authenticated/products/_hooks/to-product-header"
import { describe, expect, it } from "vitest"

describe("ProductFacts", () => {
	it("pairs each label with its value and note", () => {
		render(
			<ProductFacts
				facts={[
					{
						id: "price",
						label: "Harga",
						value: "Rp 85.000",
						note: "Harga jual per barang",
						tone: FACT_TONE.neutral,
					},
					{
						id: "stock",
						label: "Stok",
						value: "0 pcs",
						note: "Stok habis",
						tone: FACT_TONE.danger,
					},
				]}
			/>,
		)

		expect(screen.getByText("Harga").tagName).toBe("DT")
		expect(screen.getByText("Rp 85.000").tagName).toBe("DD")
		expect(screen.getByText("Stok habis")).toHaveClass("text-text-error-primary")
		expect(screen.getByText("Harga jual per barang")).toHaveClass("text-text-tertiary")
	})

	it("renders an empty grid without facts", () => {
		const { container } = render(<ProductFacts facts={[]} />)

		expect(container.querySelectorAll("dt")).toHaveLength(0)
	})
})
