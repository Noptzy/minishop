import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { ProductLoadMore } from "@web/routes/_authenticated/products/_components/product-load-more"
import { describe, expect, it, vi } from "vitest"

describe("ProductLoadMore", () => {
	it("loads the next page when pressed", async () => {
		const onLoad = vi.fn()
		render(
			<ProductLoadMore hasMore isLoading={false} label="Tampilkan lebih banyak" onLoad={onLoad} />,
		)

		await userEvent.click(screen.getByRole("button", { name: "Tampilkan lebih banyak" }))
		expect(onLoad).toHaveBeenCalledTimes(1)
	})

	it("cannot be pressed twice while loading", async () => {
		const onLoad = vi.fn()
		render(<ProductLoadMore hasMore isLoading label="Tampilkan lebih banyak" onLoad={onLoad} />)

		const button = screen.getByRole("button", { name: "Tampilkan lebih banyak" })
		expect(button).toBeDisabled()
		expect(button).toHaveAttribute("aria-busy", "true")
		await userEvent.click(button)
		expect(onLoad).not.toHaveBeenCalled()
	})

	it("disappears when there is nothing more", () => {
		render(
			<ProductLoadMore
				hasMore={false}
				isLoading={false}
				label="Tampilkan lebih banyak"
				onLoad={vi.fn()}
			/>,
		)

		expect(screen.queryByRole("button")).toBeNull()
	})
})
