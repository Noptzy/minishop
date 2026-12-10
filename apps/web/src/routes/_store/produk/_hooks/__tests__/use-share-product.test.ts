import { renderHook } from "@testing-library/react"
import { useShareProduct } from "@web/routes/_store/produk/_hooks/use-share-product"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const show = vi.fn()

vi.mock("@web/libs/toast", () => ({
	TOAST_TONE: { success: "success", error: "error", info: "information", neutral: "neutral" },
	useToast: () => ({ show }),
}))

beforeEach(() => show.mockClear())
afterEach(() => vi.unstubAllGlobals())

describe("useShareProduct", () => {
	it("opens the system share sheet with the name and the link when the browser has one", async () => {
		const share = vi.fn().mockResolvedValue(undefined)
		vi.stubGlobal("navigator", { share })
		const { result } = renderHook(() => useShareProduct())

		await result.current("Kaos Polos")

		expect(share).toHaveBeenCalledWith({ title: "Kaos Polos", url: window.location.href })
		expect(show).not.toHaveBeenCalled()
	})

	it("stays quiet when the visitor closes the share sheet", async () => {
		vi.stubGlobal("navigator", { share: vi.fn().mockRejectedValue(new Error("AbortError")) })
		const { result } = renderHook(() => useShareProduct())

		await expect(result.current("Kaos Polos")).resolves.toBeUndefined()

		expect(show).not.toHaveBeenCalled()
	})

	it("copies the link and says so when there is no share sheet", async () => {
		const writeText = vi.fn().mockResolvedValue(undefined)
		vi.stubGlobal("navigator", { clipboard: { writeText } })
		const { result } = renderHook(() => useShareProduct())

		await result.current("Kaos Polos")

		expect(writeText).toHaveBeenCalledWith(window.location.href)
		expect(show).toHaveBeenCalledWith(expect.objectContaining({ tone: "success" }))
	})

	it("tells the visitor plainly when the link cannot be copied", async () => {
		vi.stubGlobal("navigator", {
			clipboard: { writeText: vi.fn().mockRejectedValue(new Error("denied")) },
		})
		const { result } = renderHook(() => useShareProduct())

		await result.current("Kaos Polos")

		expect(show).toHaveBeenCalledWith(expect.objectContaining({ tone: "error" }))
	})

	it("does not crash in a browser with neither a share sheet nor a clipboard", async () => {
		vi.stubGlobal("navigator", {})
		const { result } = renderHook(() => useShareProduct())

		await result.current("Kaos Polos")

		expect(show).toHaveBeenCalledWith(expect.objectContaining({ tone: "error" }))
	})
})
