import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { FilterFooter } from "@web/routes/_store/produk/_components/filter-footer"
import { describe, expect, it, vi } from "vitest"

describe("FilterFooter", () => {
	it("resets and finishes through separate buttons", async () => {
		const onReset = vi.fn()
		const onDone = vi.fn()
		render(<FilterFooter onReset={onReset} onDone={onDone} />)

		await userEvent.click(screen.getByRole("button", { name: "Atur ulang" }))
		await userEvent.click(screen.getByRole("button", { name: "Selesai" }))

		expect(onReset).toHaveBeenCalledOnce()
		expect(onDone).toHaveBeenCalledOnce()
	})

	it("submits the surrounding form when there is no done handler", async () => {
		const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault())
		render(
			<form onSubmit={onSubmit}>
				<FilterFooter onReset={() => undefined} />
			</form>,
		)

		await userEvent.click(screen.getByRole("button", { name: "Selesai" }))

		expect(onSubmit).toHaveBeenCalledOnce()
	})

	it("never submits a form from the reset button", async () => {
		const onSubmit = vi.fn((event: { preventDefault: () => void }) => event.preventDefault())
		render(
			<form onSubmit={onSubmit}>
				<FilterFooter onReset={() => undefined} />
			</form>,
		)

		await userEvent.click(screen.getByRole("button", { name: "Atur ulang" }))

		expect(onSubmit).not.toHaveBeenCalled()
	})

	it("uses the label it is given for the done button", () => {
		render(<FilterFooter onReset={() => undefined} onDone={() => undefined} doneLabel="Terapkan" />)

		expect(screen.getByRole("button", { name: "Terapkan" })).toBeInTheDocument()
		expect(screen.queryByRole("button", { name: "Selesai" })).not.toBeInTheDocument()
	})
})
