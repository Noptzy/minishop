import { act, renderHook } from "@testing-library/react"
import { useCatalogFilters } from "@web/routes/_store/produk/_hooks/use-catalog-filters"
import { beforeEach, describe, expect, it, vi } from "vitest"

const state = vi.hoisted(() => ({
	search: {} as Record<string, unknown>,
	navigate: vi.fn(),
}))

vi.mock("@tanstack/react-router", () => ({
	getRouteApi: () => ({ useSearch: () => state.search, useNavigate: () => state.navigate }),
}))

function lastSearch(current: Record<string, unknown>): Record<string, unknown> {
	const call = state.navigate.mock.calls.at(-1)?.[0] as {
		search: (current: Record<string, unknown>) => Record<string, unknown>
	}
	return call.search(current)
}

beforeEach(() => {
	state.search = { page: 3, q: "", category: "all", sort: "createdAt:desc" }
	state.navigate.mockReset()
})

describe("useCatalogFilters", () => {
	it("reports nothing active for a bare search", () => {
		const { result } = renderHook(() => useCatalogFilters())

		expect(result.current.activeCount).toBe(0)
		expect(result.current.isInStock).toBe(false)
		expect(result.current.ratingValue).toBe("all")
		expect(result.current.pricePillLabel).toBe("Harga")
	})

	it("reads the active filters from the URL", () => {
		state.search = {
			...state.search,
			minPrice: 100000,
			maxPrice: 250000,
			minRating: 4,
			inStock: true,
		}
		const { result } = renderHook(() => useCatalogFilters())

		expect(result.current.activeCount).toBe(3)
		expect(result.current.hasPrice).toBe(true)
		expect(result.current.hasRating).toBe(true)
		expect(result.current.ratingValue).toBe("4")
		expect(result.current.isInStock).toBe(true)
	})

	it("goes back to page one and keeps other search values when a filter changes", () => {
		const { result } = renderHook(() => useCatalogFilters())

		act(() => result.current.setRating("4"))

		expect(lastSearch({ page: 3, q: "kaos", minRating: undefined })).toMatchObject({
			page: 1,
			q: "kaos",
			minRating: 4,
		})
	})

	it("keeps the scroll position so the list does not jump to the top", () => {
		const { result } = renderHook(() => useCatalogFilters())

		act(() => result.current.setInStock(true))

		expect(state.navigate.mock.calls.at(-1)?.[0]).toMatchObject({ resetScroll: false })
	})

	it("ignores a rating value that is not offered", () => {
		const { result } = renderHook(() => useCatalogFilters())

		act(() => result.current.setRating("9"))

		expect(lastSearch({ minRating: 4 })).toMatchObject({ minRating: undefined })
	})

	it("removes the stock flag instead of sending false", () => {
		const { result } = renderHook(() => useCatalogFilters())

		act(() => result.current.setInStock(true))
		expect(lastSearch({})).toMatchObject({ inStock: true })

		act(() => result.current.setInStock(false))
		expect(lastSearch({ inStock: true })).toMatchObject({ inStock: undefined })
	})

	it("sets and clears a price range", () => {
		const { result } = renderHook(() => useCatalogFilters())

		act(() => result.current.setPrice({ min: 0, max: 500 }))
		expect(lastSearch({})).toMatchObject({ minPrice: 0, maxPrice: 500 })

		act(() => result.current.resetPrice())
		expect(lastSearch({ minPrice: 0, maxPrice: 500 })).toMatchObject({
			minPrice: undefined,
			maxPrice: undefined,
		})
	})

	it("clears every filter but keeps the query and the category", () => {
		const { result } = renderHook(() => useCatalogFilters())

		act(() => result.current.resetAll())

		expect(
			lastSearch({ q: "kaos", category: "fashion", minPrice: 1, minRating: 3, inStock: true }),
		).toEqual({
			q: "kaos",
			category: "fashion",
			minPrice: undefined,
			maxPrice: undefined,
			minRating: undefined,
			inStock: undefined,
			page: 1,
		})
	})
})
