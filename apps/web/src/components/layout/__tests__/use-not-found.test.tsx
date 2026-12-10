import { renderHook } from "@testing-library/react"
import { isAdminPath, useNotFound } from "@web/components/layout/use-not-found"
import { beforeEach, describe, expect, it, vi } from "vitest"

const state = vi.hoisted(() => ({ pathname: "/" }))

vi.mock("@tanstack/react-router", () => ({
	useRouterState: (options: { select: (router: { location: { pathname: string } }) => unknown }) =>
		options.select({ location: { pathname: state.pathname } }),
}))

beforeEach(() => {
	state.pathname = "/"
})

describe("isAdminPath", () => {
	it.each(["/dashboard", "/products", "/products/01JD", "/orders", "/orders/01JD", "/audit"])(
		"treats %s as an admin page",
		(path) => {
			expect(isAdminPath(path)).toBe(true)
		},
	)

	it.each([
		"/",
		"/produk",
		"/produk/01JD",
		"/pesanan/01JD",
		"/keranjang",
		"/auth/login",
		"/productsx",
		"/dashboards",
		"",
	])("treats %j as a store page", (path) => {
		expect(isAdminPath(path)).toBe(false)
	})
})

describe("useNotFound", () => {
	it("sends a shopper who followed a bad link back to the store, never to the dashboard", () => {
		state.pathname = "/produk/tidak-ada/aneh"
		const { result } = renderHook(() => useNotFound())

		expect(result.current.href).toBe("/")
		expect(result.current.actionLabel).toBe("Ke beranda toko")
		expect(result.current.description).toMatch(/lanjut belanja/)
	})

	it("sends an admin who followed a bad link back to the dashboard", () => {
		state.pathname = "/orders/tidak-ada/aneh"
		const { result } = renderHook(() => useNotFound())

		expect(result.current.href).toBe("/dashboard")
		expect(result.current.actionLabel).toBe("Kembali ke ringkasan")
	})

	it("treats an address that matches nothing as a store address", () => {
		state.pathname = "/asal-ketik"
		const { result } = renderHook(() => useNotFound())

		expect(result.current.href).toBe("/")
	})
})
