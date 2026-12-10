import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { AdjustStockDialog } from "@web/routes/_authenticated/products/_components/adjust-stock-dialog"
import type { TProduct } from "@web/routes/_authenticated/products/_schema"
import { describe, expect, it, vi } from "vitest"

const product: TProduct = {
	id: "01JDPRODUCT",
	name: "Kopi Gayo 250 gram",
	description: "Kopi",
	price: 85000,
	stock: 7,
	soldCount: 0,
	ratingAverage: null,
	ratingCount: 0,
	imageUrls: [],
	version: 1,
	createdAt: null,
	updatedAt: null,
}

function renderDialog(onClose = vi.fn()) {
	const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } })

	render(
		<QueryClientProvider client={queryClient}>
			<AdjustStockDialog product={product} onClose={onClose} />
		</QueryClientProvider>,
	)

	return { onClose }
}

describe("AdjustStockDialog", () => {
	it("renders exactly one dialog panel, never a dialog nested in a dialog", () => {
		renderDialog()

		expect(screen.getAllByRole("dialog")).toHaveLength(1)
	})

	it("names the product and shows the current stock", () => {
		renderDialog()

		expect(screen.getByText("Atur stok Kopi Gayo 250 gram")).toBeInTheDocument()
		expect(screen.getByText("Stok saat ini 7 pcs")).toBeInTheDocument()
	})

	it("closes from the cancel button", async () => {
		const { onClose } = renderDialog()

		await userEvent.click(screen.getByRole("button", { name: "Batal" }))

		expect(onClose).toHaveBeenCalled()
	})

	it("blocks submit and explains an empty change instead of calling the server", async () => {
		renderDialog()

		await userEvent.click(screen.getByRole("button", { name: "Simpan stok" }))

		expect(await screen.findByText("Kolom ini wajib diisi")).toBeInTheDocument()
	})

	it.each([
		["0", /tidak boleh 0/],
		["abc", /Tulis angkanya saja/],
		["1.5", /Tulis angkanya saja/],
		["-", /Tulis angkanya saja/],
		["100001", /paling banyak 100\.000 barang/],
		["-8", /Stok sekarang cuma 7 pcs/],
	])("rejects %s as a stock change and says why in plain words", async (value, message) => {
		renderDialog()

		await userEvent.type(screen.getByLabelText("Tambah atau kurangi stok"), value)
		await userEvent.click(screen.getByRole("button", { name: "Simpan stok" }))

		expect((await screen.findAllByText(message)).length).toBeGreaterThan(0)
	})

	it.each(["10", "+10", "-7", " 3 "])("accepts %s without any error", async (value) => {
		renderDialog()

		await userEvent.type(screen.getByLabelText("Tambah atau kurangi stok"), value)
		await userEvent.tab()

		expect(screen.queryByText(/Tulis angkanya saja|tidak boleh 0|Stok sekarang cuma/)).toBeNull()
	})
})
