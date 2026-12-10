import { act, render, renderHook, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { SearchInput } from "@web/components/ui/data-table/search-input"
import { useSearchInput } from "@web/components/ui/data-table/use-search-input"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

beforeEach(() => {
	vi.useFakeTimers()
})

afterEach(() => {
	vi.useRealTimers()
})

describe("useSearchInput", () => {
	it("sends the trimmed word after the person stops typing", () => {
		const onSearch = vi.fn()
		const { result } = renderHook(() => useSearchInput("", onSearch))

		act(() => result.current.onChange("  kaos "))
		expect(onSearch).not.toHaveBeenCalled()

		act(() => vi.advanceTimersByTime(300))
		expect(onSearch).toHaveBeenCalledWith("kaos")
	})

	it("sends nothing for a single letter because the server needs two", () => {
		const onSearch = vi.fn()
		const { result } = renderHook(() => useSearchInput("", onSearch))

		act(() => result.current.onChange("k"))
		act(() => vi.advanceTimersByTime(300))

		expect(onSearch).toHaveBeenCalledWith("")
	})

	it("clears the search right away from the clear button", () => {
		const onSearch = vi.fn()
		const { result } = renderHook(() => useSearchInput("kaos", onSearch))

		act(() => result.current.onClear())

		expect(onSearch).toHaveBeenCalledWith("")
	})

	it("keeps the same box while the address follows what was typed", () => {
		const { result, rerender } = renderHook(({ value }) => useSearchInput(value, vi.fn()), {
			initialProps: { value: "" },
		})
		const before = result.current.inputKey

		act(() => result.current.onChange("kaos"))
		act(() => vi.advanceTimersByTime(300))
		rerender({ value: "kaos" })

		expect(result.current.inputKey).toBe(before)
	})

	it("builds a fresh box when the address changes from somewhere else", () => {
		const { result, rerender } = renderHook(({ value }) => useSearchInput(value, vi.fn()), {
			initialProps: { value: "" },
		})
		const before = result.current.inputKey

		rerender({ value: "kaos" })

		expect(result.current.inputKey).not.toBe(before)
	})

	it("builds a fresh box when a filter reset empties the address", () => {
		const { result, rerender } = renderHook(({ value }) => useSearchInput(value, vi.fn()), {
			initialProps: { value: "kaos" },
		})
		const before = result.current.inputKey

		rerender({ value: "" })

		expect(result.current.inputKey).not.toBe(before)
	})
})

describe("SearchInput", () => {
	function renderInput(value: string) {
		const onSearch = vi.fn()
		const view = render(
			<SearchInput
				value={value}
				placeholder="Cari produk"
				label="Cari produk"
				onSearch={onSearch}
			/>,
		)
		return { onSearch, ...view }
	}

	it("starts with the word that is already in the address", () => {
		renderInput("kaos")

		expect(screen.getByRole("searchbox")).toHaveValue("kaos")
	})

	it("shows the new word when the address changes from somewhere else", () => {
		const { rerender, onSearch } = renderInput("")

		rerender(
			<SearchInput
				value="kaos"
				placeholder="Cari produk"
				label="Cari produk"
				onSearch={onSearch}
			/>,
		)

		expect(screen.getByRole("searchbox")).toHaveValue("kaos")
	})

	it("empties the box when the address is cleared from somewhere else", () => {
		const { rerender, onSearch } = renderInput("kaos")

		rerender(
			<SearchInput value="" placeholder="Cari produk" label="Cari produk" onSearch={onSearch} />,
		)

		expect(screen.getByRole("searchbox")).toHaveValue("")
	})

	it("does not wipe what is being typed when the address catches up", async () => {
		vi.useRealTimers()
		const user = userEvent.setup()
		const { rerender, onSearch } = renderInput("")

		await user.type(screen.getByRole("searchbox"), "kaos")
		await vi.waitFor(() => expect(onSearch).toHaveBeenLastCalledWith("kaos"))
		await user.type(screen.getByRole("searchbox"), " po")
		rerender(
			<SearchInput
				value="kaos"
				placeholder="Cari produk"
				label="Cari produk"
				onSearch={onSearch}
			/>,
		)

		expect(screen.getByRole("searchbox")).toHaveValue("kaos po")
	})
})
