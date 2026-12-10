import { act, renderHook, waitFor } from "@testing-library/react"
import { usePricePanel } from "@web/routes/_store/produk/_hooks/use-price-panel"
import { beforeEach, describe, expect, it, vi } from "vitest"

const state = vi.hoisted(() => ({
	search: {} as Record<string, unknown>,
	navigate: vi.fn(),
}))

vi.mock("@tanstack/react-router", () => ({
	getRouteApi: () => ({ useSearch: () => state.search, useNavigate: () => state.navigate }),
}))

function appliedSearch(): Record<string, unknown> {
	const call = state.navigate.mock.calls.at(-1)?.[0] as {
		search: (current: Record<string, unknown>) => Record<string, unknown>
	}
	return call.search({})
}

beforeEach(() => {
	state.search = { page: 1 }
	state.navigate.mockReset()
})

describe("usePricePanel", () => {
	it("starts with empty fields and no selected preset", () => {
		const { result } = renderHook(() => usePricePanel(() => undefined))

		expect(result.current.form.state.values).toEqual({ min: "", max: "" })
		expect(result.current.selectedId).toBeUndefined()
	})

	it("starts from the range already in the URL", () => {
		state.search = { page: 1, minPrice: 100000, maxPrice: 250000 }
		const { result } = renderHook(() => usePricePanel(() => undefined))

		expect(result.current.form.state.values).toEqual({ min: "100000", max: "250000" })
		expect(result.current.selectedId).toBe("100-250")
	})

	it("applies a preset at once and fills the fields", async () => {
		const { result } = renderHook(() => usePricePanel(() => undefined))

		act(() => result.current.choose({ max: 100000 }))

		expect(appliedSearch()).toMatchObject({ minPrice: undefined, maxPrice: 100000, page: 1 })
		await waitFor(() =>
			expect(result.current.form.state.values).toEqual({ min: "", max: "100000" }),
		)
	})

	it("applies typed amounts and closes on done", async () => {
		const onDone = vi.fn()
		const { result } = renderHook(() => usePricePanel(onDone))

		act(() => {
			result.current.form.setFieldValue("min", "50000")
			result.current.form.setFieldValue("max", "90000")
		})
		await act(async () => {
			await result.current.form.handleSubmit()
		})

		expect(appliedSearch()).toMatchObject({ minPrice: 50000, maxPrice: 90000 })
		expect(onDone).toHaveBeenCalledOnce()
	})

	it("refuses a maximum below the minimum and keeps the popover open", async () => {
		const onDone = vi.fn()
		const { result } = renderHook(() => usePricePanel(onDone))

		act(() => {
			result.current.form.setFieldValue("min", "90000")
			result.current.form.setFieldValue("max", "50000")
		})
		await act(async () => {
			await result.current.form.handleSubmit()
		})

		expect(state.navigate).not.toHaveBeenCalled()
		expect(onDone).not.toHaveBeenCalled()
	})

	it("clears the fields and the URL on reset", async () => {
		state.search = { page: 1, minPrice: 1, maxPrice: 2 }
		const { result } = renderHook(() => usePricePanel(() => undefined))

		act(() => result.current.reset())

		expect(appliedSearch()).toMatchObject({ minPrice: undefined, maxPrice: undefined })
		await waitFor(() => expect(result.current.form.state.values).toEqual({ min: "", max: "" }))
	})
})
