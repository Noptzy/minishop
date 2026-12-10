import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { RadioList } from "@web/components/ui/radio-list"
import { describe, expect, it, vi } from "vitest"

const OPTIONS = [
	{ id: "all", label: "Semua" },
	{ id: "4", label: "4 ke atas" },
]

describe("RadioList", () => {
	it("marks only the chosen option", () => {
		render(<RadioList label="Rating" value="4" options={OPTIONS} onChange={() => undefined} />)

		expect(screen.getByRole("radio", { name: "4 ke atas" })).toBeChecked()
		expect(screen.getByRole("radio", { name: "Semua" })).not.toBeChecked()
	})

	it("reports the id of the option that was clicked", async () => {
		const onChange = vi.fn()
		render(<RadioList label="Rating" value="all" options={OPTIONS} onChange={onChange} />)

		await userEvent.click(screen.getByRole("radio", { name: "4 ke atas" }))

		expect(onChange).toHaveBeenCalledWith("4")
	})

	it("is named after the group and moves with the arrow keys", async () => {
		const onChange = vi.fn()
		render(<RadioList label="Rating" value="all" options={OPTIONS} onChange={onChange} />)

		expect(screen.getByRole("radiogroup", { name: "Rating" })).toBeInTheDocument()
		await userEvent.tab()
		await userEvent.keyboard("{ArrowDown}")

		expect(onChange).toHaveBeenCalledWith("4")
	})

	it("renders an empty group without crashing", () => {
		render(<RadioList label="Rating" value="" options={[]} onChange={() => undefined} />)

		expect(screen.queryAllByRole("radio")).toHaveLength(0)
	})
})
