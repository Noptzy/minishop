import { act, renderHook } from "@testing-library/react"
import { useCatalog } from "@web/routes/_store/produk/_hooks/use-catalog"
import { beforeEach, describe, expect, it, vi } from "vitest"

const state = vi.hoisted(() => ({
	search: {} as Record<string, unknown>,
	rows: [] as unknown[],
	totalPages: 1,
	navigate: vi.fn(),
}))

vi.mock("@tanstack/react-router", () => ({
	getRouteApi: () => ({ useSearch: () => state.search, useNavigate: () => state.navigate }),
}))

vi.mock("@tanstack/react-query", async (importOriginal) => ({
	...(await importOriginal<typeof import("@tanstack/react-query")>()),
	useSuspenseQuery: (options: { queryKey: readonly unknown[] }) => {
		if (options.queryKey.includes("categories")) {
			return {
				data: [
					{ id: "c1", slug: "fashion", name: "Fashion" },
					{ id: "c2", slug: "elektronik", name: "Elektronik" },
				],
			}
		}
		return {
			data: {
				rows: state.rows,
				meta: {
					page: 1,
					pageSize: 20,
					totalPages: state.totalPages,
					isTotalExact: true,
					hasNext: false,
				},
			},
		}
	},
}))

function product(id: string) {
	return {
		id,
		name: `Produk ${id}`,
		price: 1000,
		stock: 5,
		soldCount: 0,
		ratingCount: 0,
		ratingSum: 0,
		imageUrls: [],
		category: { id: "c1", slug: "fashion", name: "Fashion" },
	}
}

function lastNavigation() {
	return state.navigate.mock.calls.at(-1)?.[0] as {
		search: (current: Record<string, unknown>) => Record<string, unknown>
		resetScroll: boolean
	}
}

beforeEach(() => {
	state.search = { page: 1, q: "", category: "all", sort: "createdAt:desc" }
	state.rows = [product("a"), product("b")]
	state.totalPages = 1
	state.navigate.mockReset()
})

describe("useCatalog title", () => {
	it("calls the page 'Semua produk' when nothing is searched or chosen", () => {
		const { result } = renderHook(() => useCatalog())

		expect(result.current.title).toBe("Semua produk")
	})

	it("says it is a search result and repeats the word that was searched", () => {
		state.search = { ...state.search, q: "kaos" }
		const { result } = renderHook(() => useCatalog())

		expect(result.current.title).toBe("Hasil cari “kaos”")
	})

	it("ignores spaces around the searched word", () => {
		state.search = { ...state.search, q: "  kaos  " }
		const { result } = renderHook(() => useCatalog())

		expect(result.current.title).toBe("Hasil cari “kaos”")
	})

	it("uses the category name when a category is chosen without a search", () => {
		state.search = { ...state.search, category: "fashion" }
		const { result } = renderHook(() => useCatalog())

		expect(result.current.title).toBe("Fashion")
		expect(result.current.activeCategoryName).toBe("Fashion")
	})

	it("keeps the search title when a category is chosen on top of a search", () => {
		state.search = { ...state.search, q: "kaos", category: "fashion" }
		const { result } = renderHook(() => useCatalog())

		expect(result.current.title).toBe("Hasil cari “kaos”")
		expect(result.current.activeCategoryName).toBe("Fashion")
	})

	it("falls back to 'Semua produk' for a category that does not exist", () => {
		state.search = { ...state.search, category: "hantu" }
		const { result } = renderHook(() => useCatalog())

		expect(result.current.title).toBe("Semua produk")
	})
})

describe("useCatalog result label", () => {
	it("does not say '0 produk di halaman ini' when nothing matches", () => {
		state.rows = []
		const { result } = renderHook(() => useCatalog())

		expect(result.current.resultLabel).toBe("Tidak ada produk yang cocok")
	})

	it("counts plainly when everything fits on one page", () => {
		const { result } = renderHook(() => useCatalog())

		expect(result.current.resultLabel).toBe("2 produk")
	})

	it("mentions the page when there are several", () => {
		state.totalPages = 3
		const { result } = renderHook(() => useCatalog())

		expect(result.current.resultLabel).toBe("2 produk di halaman ini")
	})
})

describe("useCatalog navigation", () => {
	it("keeps the scroll position when the order changes, so the page does not jump to the top", () => {
		const { result } = renderHook(() => useCatalog())

		act(() => result.current.selectSort("price:asc"))

		expect(lastNavigation().resetScroll).toBe(false)
		expect(lastNavigation().search({ page: 4, q: "kaos" })).toMatchObject({
			sort: "price:asc",
			page: 1,
			q: "kaos",
		})
	})

	it("falls back to the newest order for an unknown order", () => {
		const { result } = renderHook(() => useCatalog())

		act(() => result.current.selectSort("acak"))

		expect(lastNavigation().search({})).toMatchObject({ sort: "createdAt:desc" })
	})

	it("keeps the scroll position when the category or search is changed or cleared", () => {
		const { result } = renderHook(() => useCatalog())

		act(() => result.current.selectCategory("fashion"))
		expect(lastNavigation().resetScroll).toBe(false)

		act(() => result.current.setQuery("kaos"))
		expect(lastNavigation().resetScroll).toBe(false)

		act(() => result.current.clearFilters())
		expect(lastNavigation().resetScroll).toBe(false)
		expect(
			lastNavigation().search({ q: "kaos", category: "fashion", inStock: true }),
		).toMatchObject({
			q: "",
			category: "all",
			inStock: undefined,
		})
	})

	it("scrolls back to the top when the person moves to another page", () => {
		const { result } = renderHook(() => useCatalog())

		act(() => result.current.setPage(2))

		expect(lastNavigation().resetScroll).toBe(true)
		expect(lastNavigation().search({ page: 1 })).toMatchObject({ page: 2 })
	})
})
