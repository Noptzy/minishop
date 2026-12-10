import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { RingChart } from "@web/components/ui/charts/ring-chart"
import { describe, expect, it } from "vitest"

const segments = [
	{
		id: "healthy",
		value: 4,
		tone: "primary" as const,
		tip: { title: "Stok aman", value: "4 dari 11 produk aktif (36%)" },
	},
	{
		id: "out",
		value: 0,
		tone: "danger" as const,
		tip: { title: "Stok habis", value: "0 dari 11 produk aktif (0%)" },
	},
]

describe("RingChart", () => {
	it("keeps the centre text but adds nothing the caller did not pass", () => {
		render(
			<RingChart segments={segments} label="Perbandingan stok">
				<span>36%</span>
			</RingChart>,
		)

		expect(screen.getByRole("img", { name: "Perbandingan stok" })).toHaveTextContent("36%")
		expect(screen.queryByText("Stok aman")).not.toBeInTheDocument()
	})

	it("explains a ring in a tooltip while its arc is hovered", async () => {
		const user = userEvent.setup()
		const { container } = render(<RingChart segments={segments} label="Stok" />)
		const firstRing = container.querySelector("g")

		expect(firstRing).not.toBeNull()
		if (firstRing === null) return
		await user.hover(firstRing)

		expect(screen.getByRole("tooltip")).toHaveTextContent("Stok aman")
		expect(screen.getByRole("tooltip")).toHaveTextContent("4 dari 11 produk aktif (36%)")
	})

	it("still explains an empty ring, whose arc is invisible", async () => {
		const user = userEvent.setup()
		const { container } = render(<RingChart segments={segments} label="Stok" />)
		const rings = container.querySelectorAll("g")

		await user.hover(rings[1] as Element)

		expect(screen.getByRole("tooltip")).toHaveTextContent("0 dari 11 produk aktif (0%)")
	})

	it("hides the tooltip again when the pointer leaves", async () => {
		const user = userEvent.setup()
		const { container } = render(<RingChart segments={segments} label="Stok" />)
		const firstRing = container.querySelector("g") as Element

		await user.hover(firstRing)
		await user.unhover(firstRing)

		expect(screen.queryByRole("tooltip")).not.toBeInTheDocument()
	})

	it("draws nothing and does not crash without segments", () => {
		const { container } = render(<RingChart segments={[]} label="Kosong" />)

		expect(container.querySelectorAll("g")).toHaveLength(0)
	})
})
