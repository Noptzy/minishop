import { RiBox3Line } from "@remixicon/react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { AdminSearchDialog } from "@web/components/layout/admin-search-dialog"
import type { TAdminSearchGroup } from "@web/components/layout/to-admin-search-items"
import { beforeEach, describe, expect, it, vi } from "vitest"

const state = vi.hoisted(() => ({
	query: "",
	isOpen: true,
	choose: vi.fn(),
	setQuery: vi.fn(),
	setOpen: vi.fn(),
	groups: [] as TAdminSearchGroup[],
}))

vi.mock("@web/components/layout/use-admin-search", () => ({
	useAdminSearch: () => ({
		isOpen: state.isOpen,
		query: state.query,
		groups: state.groups,
		choose: state.choose,
		setQuery: (value: string) => {
			state.query = value
			state.setQuery(value)
		},
		setOpen: state.setOpen,
		open: vi.fn(),
	}),
}))

const GROUPS: TAdminSearchGroup[] = [
	{
		id: "page",
		label: "Halaman",
		items: [
			{
				id: "page:products",
				kind: "page",
				label: "Produk",
				description: "Pindah ke halaman ini",
				textValue: "Produk Pindah ke halaman ini",
				icon: RiBox3Line,
			},
			{
				id: "page:orders",
				kind: "page",
				label: "Pesanan",
				description: "Pindah ke halaman ini",
				textValue: "Pesanan Pindah ke halaman ini",
				icon: RiBox3Line,
			},
		],
	},
	{
		id: "tour",
		label: "Panduan langkah demi langkah",
		items: [
			{
				id: "tour:products",
				kind: "tour",
				label: "Cara menambah produk",
				description: "Dari tombol tambah sampai tampil",
				textValue: "Cara menambah produk tutorial foto harga",
				icon: RiBox3Line,
			},
		],
	},
]

beforeEach(() => {
	state.query = ""
	state.isOpen = true
	state.groups = GROUPS
	state.choose.mockReset()
	state.setQuery.mockReset()
	state.setOpen.mockReset()
})

describe("AdminSearchDialog", () => {
	it("lists every page and tour under its heading", () => {
		render(<AdminSearchDialog />)

		expect(screen.getByText("Halaman")).toBeInTheDocument()
		expect(screen.getByText("Panduan langkah demi langkah")).toBeInTheDocument()
		expect(screen.getAllByRole("menuitem")).toHaveLength(3)
	})

	it("opens the page that is clicked", async () => {
		render(<AdminSearchDialog />)

		await userEvent.click(screen.getByRole("menuitem", { name: /Pesanan/ }))

		expect(state.choose).toHaveBeenCalledWith("page:orders")
	})

	it("starts a tour that is clicked", async () => {
		render(<AdminSearchDialog />)

		await userEvent.click(screen.getByRole("menuitem", { name: /Cara menambah produk/ }))

		expect(state.choose).toHaveBeenCalledWith("tour:products")
	})

	it("reports what the person types", async () => {
		render(<AdminSearchDialog />)

		await userEvent.type(screen.getByRole("searchbox"), "foto")

		expect(state.setQuery).toHaveBeenLastCalledWith("foto")
	})

	it("shows only the matches for the query, including keyword hits", () => {
		state.query = "foto"
		render(<AdminSearchDialog />)

		expect(screen.getAllByRole("menuitem")).toHaveLength(1)
		expect(screen.getByRole("menuitem", { name: /Cara menambah produk/ })).toBeInTheDocument()
		expect(screen.queryByText("Halaman")).not.toBeInTheDocument()
	})

	it("matches without caring about upper or lower case", () => {
		state.query = "PESANAN"
		render(<AdminSearchDialog />)

		expect(screen.getAllByRole("menuitem")).toHaveLength(1)
	})

	it("says nothing matched instead of showing an empty box", () => {
		state.query = "zzzzzz"
		render(<AdminSearchDialog />)

		expect(screen.queryByText("Produk")).not.toBeInTheDocument()
		expect(screen.queryByText("Cara menambah produk")).not.toBeInTheDocument()
		expect(screen.getByText(/Tidak ada yang cocok/)).toBeInTheDocument()
	})

	it("shows the empty message when the admin may see nothing at all", () => {
		state.groups = []
		render(<AdminSearchDialog />)

		expect(screen.getByText(/Tidak ada yang cocok/)).toBeInTheDocument()
	})

	it("renders nothing while closed", () => {
		state.isOpen = false
		render(<AdminSearchDialog />)

		expect(screen.queryByRole("searchbox")).not.toBeInTheDocument()
	})
})
