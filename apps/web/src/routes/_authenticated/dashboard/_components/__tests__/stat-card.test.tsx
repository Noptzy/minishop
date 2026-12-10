import { RiCoinsFill } from "@remixicon/react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { StatCard } from "@web/routes/_authenticated/dashboard/_components/stat-card"
import type { TStatView } from "@web/routes/_authenticated/dashboard/_hooks/to-stats"
import { describe, expect, it } from "vitest"

const stat: TStatView = {
	id: "revenue",
	label: "Pendapatan",
	value: "Rp 24.119.000",
	caption: "vs 30 hari sebelumnya",
	hint: "Jumlah uang dari semua pesanan pada rentang waktu ini",
	hintLabel: "Tentang Pendapatan",
	tone: "emerald",
	icon: RiCoinsFill,
	deltaDirection: "up",
	deltaLabel: "+49,9%",
}

describe("StatCard", () => {
	it("shows the label, value and caption", () => {
		render(<StatCard stat={stat} order={0} />)

		expect(screen.getByRole("heading", { name: "Pendapatan" })).toBeInTheDocument()
		expect(screen.getByText("Rp 24.119.000")).toBeInTheDocument()
		expect(screen.getByText("vs 30 hari sebelumnya")).toBeInTheDocument()
	})

	it("explains the number when the info button is reached with the keyboard", async () => {
		render(<StatCard stat={stat} order={0} />)

		await userEvent.tab()

		expect(screen.getByRole("button", { name: "Tentang Pendapatan" })).toHaveFocus()
		expect(await screen.findByRole("tooltip")).toHaveTextContent(stat.hint)
	})

	it("hides the explanation again with Escape", async () => {
		render(<StatCard stat={stat} order={0} />)
		await userEvent.tab()
		await screen.findByRole("tooltip")

		await userEvent.keyboard("{Escape}")

		expect(screen.queryByRole("tooltip")).toBeNull()
	})

	it.each(["up", "down", "flat", "new"] as const)("renders the %s change pill", (direction) => {
		render(<StatCard stat={{ ...stat, deltaDirection: direction, deltaLabel: "42%" }} order={2} />)

		expect(screen.getByText("42%")).toBeInTheDocument()
	})
})
