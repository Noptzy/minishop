import { renderHook } from "@testing-library/react"
import { useStoreHeader } from "@web/components/store/use-store-header"
import { beforeEach, describe, expect, it, vi } from "vitest"

const router = vi.hoisted(() => ({ navigate: vi.fn() }))

vi.mock("@tanstack/react-router", () => ({ useRouter: () => router }))

vi.mock("@web/libs/cart", () => ({ useCartCount: () => 3 }))

beforeEach(() => {
	router.navigate.mockReset()
})

describe("useStoreHeader search", () => {
	it("opens the catalog with the trimmed word", () => {
		const { result } = renderHook(() => useStoreHeader())

		result.current.search("  kaos polos ")

		expect(router.navigate).toHaveBeenCalledWith({
			to: "/produk",
			search: { page: 1, q: "kaos polos", category: "all", sort: "createdAt:desc" },
		})
	})

	it.each(["", " ", "a", " a ", "\n"])(
		"does nothing for %j so nobody lands on an error page",
		(query) => {
			const { result } = renderHook(() => useStoreHeader())

			result.current.search(query)

			expect(router.navigate).not.toHaveBeenCalled()
		},
	)

	it("accepts two letters", () => {
		const { result } = renderHook(() => useStoreHeader())

		result.current.search("ka")

		expect(router.navigate).toHaveBeenCalledTimes(1)
	})

	it("tells how many things are in the cart", () => {
		const { result } = renderHook(() => useStoreHeader())

		expect(result.current.cartCount).toBe(3)
		expect(result.current.cartLabel).toContain("3")
	})
})
