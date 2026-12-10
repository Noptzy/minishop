import { RiLineChartLine } from "@remixicon/react"
import { render, screen } from "@testing-library/react"
import { CardEmpty } from "@web/components/ui/card-empty"
import { CardHeadline } from "@web/components/ui/card-headline"
import { ChartCard } from "@web/components/ui/chart-card"
import { ChartCardSkeleton } from "@web/components/ui/chart-card-skeleton"
import { describe, expect, it } from "vitest"

describe("ChartCard", () => {
	it("shows the label as a heading with the headline, caption, side action and body", () => {
		render(
			<ChartCard
				icon={RiLineChartLine}
				label="Pendapatan harian"
				headline={<CardHeadline value="Rp 36.223.000" />}
				caption="Rp 23.146.000 pada 30 hari sebelumnya"
				aside={<button type="button">Semua</button>}
			>
				<p>isi grafik</p>
			</ChartCard>,
		)

		expect(screen.getByRole("heading", { name: "Pendapatan harian" })).toBeInTheDocument()
		expect(screen.getByText("Rp 36.223.000")).toBeInTheDocument()
		expect(screen.getByText("Rp 23.146.000 pada 30 hari sebelumnya")).toBeInTheDocument()
		expect(screen.getByRole("button", { name: "Semua" })).toBeInTheDocument()
		expect(screen.getByText("isi grafik")).toBeInTheDocument()
	})

	it("leaves the caption out when there is none", () => {
		const { container } = render(
			<ChartCard icon={RiLineChartLine} label="Kosong">
				<span />
			</ChartCard>,
		)

		expect(container.querySelectorAll("header p")).toHaveLength(0)
	})
})

describe("CardHeadline", () => {
	it("puts the chip between the number and the suffix and truncates a long value", () => {
		render(
			<CardHeadline value={"Nama produk ".repeat(20)} suffix="dari 81 ulasan">
				<span>chip</span>
			</CardHeadline>,
		)

		const value = screen.getByText("Nama produk ".repeat(20).trim())
		expect(value).toHaveClass("truncate")
		expect(value.nextElementSibling).toHaveTextContent("chip")
		expect(value.nextElementSibling?.nextElementSibling).toHaveTextContent("dari 81 ulasan")
	})
})

describe("CardEmpty", () => {
	it("explains what is missing and offers the next step", () => {
		render(<CardEmpty description="Belum ada pesanan." action={<a href="/">Lihat toko</a>} />)

		expect(screen.getByText("Belum ada pesanan.")).toBeInTheDocument()
		expect(screen.getByRole("link", { name: "Lihat toko" })).toBeInTheDocument()
	})
})

describe("ChartCardSkeleton", () => {
	it("tells assistive tech the card is still loading", () => {
		const { container } = render(<ChartCardSkeleton />)

		expect(container.firstElementChild).toHaveAttribute("aria-busy", "true")
	})
})
