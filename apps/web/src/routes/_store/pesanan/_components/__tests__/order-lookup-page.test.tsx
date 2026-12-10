import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { OrderLookupPage } from "@web/routes/_store/pesanan/_components/order-lookup-page"
import type { ReactNode } from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

const router = vi.hoisted(() => ({ navigate: vi.fn() }))

vi.mock("@tanstack/react-router", () => ({
	useRouter: () => router,
	Link: (props: { children: ReactNode; to: string }) => <a href={props.to}>{props.children}</a>,
}))

const NUMBER = "01M9F6QFXBS4KVDT1HZE9AAF13"

beforeEach(() => {
	router.navigate.mockReset()
})

describe("OrderLookupPage", () => {
	it("tells a first-time visitor what to type and where the number comes from", () => {
		render(<OrderLookupPage />)

		expect(screen.getByRole("heading", { name: "Cek pesanan" })).toBeInTheDocument()
		expect(screen.getByLabelText("Nomor pesanan")).toBeInTheDocument()
		expect(screen.getByText(/Nomor muncul di halaman yang terbuka setelah/)).toBeInTheDocument()
		expect(screen.getByRole("link", { name: "Mulai belanja" })).toBeInTheDocument()
	})

	it("opens the order page for a pasted number, in the form the server knows", async () => {
		render(<OrderLookupPage />)

		await userEvent.type(screen.getByLabelText("Nomor pesanan"), ` ${NUMBER} `)
		await userEvent.click(screen.getByRole("button", { name: "Lihat pesanan" }))

		await waitFor(() =>
			expect(router.navigate).toHaveBeenCalledWith({
				to: "/pesanan/$orderId",
				params: { orderId: NUMBER.toLowerCase() },
			}),
		)
	})

	it("opens the order page when the whole link is pasted", async () => {
		render(<OrderLookupPage />)

		await userEvent.type(
			screen.getByLabelText("Nomor pesanan"),
			`https://toko.test/pesanan/${NUMBER.toLowerCase()}`,
		)
		await userEvent.keyboard("{Enter}")

		await waitFor(() => expect(router.navigate).toHaveBeenCalledTimes(1))
	})

	it("does not leave the page and explains the problem when the box is empty", async () => {
		render(<OrderLookupPage />)

		await userEvent.click(screen.getByRole("button", { name: "Lihat pesanan" }))

		expect(await screen.findByText("Kolom ini wajib diisi")).toBeInTheDocument()
		expect(router.navigate).not.toHaveBeenCalled()
	})

	it("does not leave the page for the short code the shop uses", async () => {
		render(<OrderLookupPage />)

		await userEvent.type(screen.getByLabelText("Nomor pesanan"), "ZE9AAF13")
		await userEvent.click(screen.getByRole("button", { name: "Lihat pesanan" }))

		expect(await screen.findByText(/26 huruf dan angka. Salin lengkap/)).toBeInTheDocument()
		expect(router.navigate).not.toHaveBeenCalled()
	})
})
