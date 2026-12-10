import { renderHook } from "@testing-library/react"
import {
	resetSearch,
	searchStore,
	setSearchDraft,
	setSearchTerm,
} from "@web/components/store/search-store"
import {
	readSearchTerm,
	useSyncSearchFromUrl,
} from "@web/components/store/use-sync-search-from-url"
import { beforeEach, describe, expect, it, vi } from "vitest"

const state = vi.hoisted(() => ({
	location: { pathname: "/produk", search: {} as unknown },
}))

vi.mock("@tanstack/react-router", () => ({
	useRouterState: (options: { select: (router: { location: typeof state.location }) => unknown }) =>
		options.select({ location: state.location }),
}))

beforeEach(() => {
	resetSearch()
	state.location = { pathname: "/produk", search: {} }
})

describe("readSearchTerm", () => {
	it("reads the term from the catalog address", () => {
		expect(readSearchTerm({ pathname: "/produk", search: { q: "kaos" } })).toBe("kaos")
	})

	it("keeps spaces and symbols the way the visitor typed them", () => {
		expect(readSearchTerm({ pathname: "/produk", search: { q: " kaos & celana " } })).toBe(
			" kaos & celana ",
		)
	})

	it.each([
		["a number", { q: 5 }],
		["a list", { q: ["a", "b"] }],
		["nothing", {}],
		["null", null],
		["a string", "q=kaos"],
		["undefined", undefined],
	])("returns an empty term when the search is %s", (_name, search) => {
		expect(readSearchTerm({ pathname: "/produk", search })).toBe("")
	})

	it.each(["/", "/keranjang", "/produk/01JD", "/dashboard"])(
		"returns an empty term on %s even if a q is present",
		(pathname) => {
			expect(readSearchTerm({ pathname, search: { q: "kaos" } })).toBe("")
		},
	)
})

describe("useSyncSearchFromUrl", () => {
	it("fills the search box when the page is opened from a link", () => {
		state.location = { pathname: "/produk", search: { q: "kaos" } }

		renderHook(() => useSyncSearchFromUrl())

		expect(searchStore.state.draft).toBe("kaos")
	})

	it("empties the search box on a page that is not a search", () => {
		setSearchDraft("sisa ketikan")
		state.location = { pathname: "/", search: {} }

		renderHook(() => useSyncSearchFromUrl())

		expect(searchStore.state.draft).toBe("")
	})

	it("also forgets the live results of the last search when the page is not a search", () => {
		setSearchDraft("kaos")
		setSearchTerm("kaos")
		state.location = { pathname: "/produk/01JD", search: {} }

		renderHook(() => useSyncSearchFromUrl())

		expect(searchStore.state).toEqual({ draft: "", term: "" })
	})

	it("leaves the live results alone while the address still holds a word", () => {
		setSearchTerm("kaos")
		state.location = { pathname: "/produk", search: { q: "kaos" } }

		renderHook(() => useSyncSearchFromUrl())

		expect(searchStore.state.term).toBe("kaos")
	})

	it("empties the box when a suggestion is opened from a catalog page that had no word in its address", () => {
		state.location = { pathname: "/produk", search: { q: "" } }
		const { rerender } = renderHook(() => useSyncSearchFromUrl())
		setSearchDraft("Topi Uji Cob")
		setSearchTerm("Topi Uji Cob")

		state.location = { pathname: "/produk/01JD", search: {} }
		rerender()

		expect(searchStore.state).toEqual({ draft: "", term: "" })
	})

	it("follows the address when the term changes", () => {
		state.location = { pathname: "/produk", search: { q: "kaos" } }
		const { rerender } = renderHook(() => useSyncSearchFromUrl())

		state.location = { pathname: "/produk", search: { q: "celana" } }
		rerender()

		expect(searchStore.state.draft).toBe("celana")
	})

	it("does not overwrite what is being typed when the address did not change", () => {
		state.location = { pathname: "/produk", search: { q: "kaos" } }
		const { rerender } = renderHook(() => useSyncSearchFromUrl())

		setSearchDraft("kaos pol")
		rerender()

		expect(searchStore.state.draft).toBe("kaos pol")
	})
})
