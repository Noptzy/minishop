import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, render, renderHook, screen, waitFor } from "@testing-library/react"
import { Toaster } from "@web/components/ui"
import { toast } from "@web/components/ui/base/toast/toast"
import { api, clearToken, readToken } from "@web/libs/api"
import { useLogin } from "@web/routes/_public/auth/login/_apis/login"
import type { ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("@web/libs/api", async (importOriginal) => ({
	...(await importOriginal<typeof import("@web/libs/api")>()),
	api: { POST: vi.fn() },
}))

const post = vi.mocked(api.POST)

const WRONG = /Email atau password salah/
const credentials = { email: "admin@gmail.com", password: "rahasia-12345" }

const unauthorized = {
	error: { status: 401, title: "Unauthorized", code: "UNAUTHORIZED", requestId: "r1" },
	response: new Response(null, { status: 401 }),
}

const accepted = {
	data: { data: { token: "token-baru", expiresAt: "2026-12-11T00:00:00Z" } },
	response: new Response(null, { status: 200 }),
}

function renderLogin() {
	const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } })
	const wrapper = ({ children }: { children: ReactNode }) => (
		<QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
	)
	render(<Toaster />)
	return renderHook(() => useLogin(), { wrapper })
}

async function signIn(hook: ReturnType<typeof renderLogin>) {
	await act(async () => {
		await hook.result.current.mutateAsync(credentials).catch(() => undefined)
	})
}

beforeEach(() => {
	clearToken()
	Element.prototype.animate = vi.fn(() => ({
		cancel: vi.fn(),
		pause: vi.fn(),
		play: vi.fn(),
	})) as never
})

afterEach(() => {
	post.mockReset()
	vi.restoreAllMocks()
})

describe("useLogin toast", () => {
	it("says the email or password is wrong when the server answers 401", async () => {
		post.mockResolvedValueOnce(unauthorized as never)
		const hook = renderLogin()

		await signIn(hook)

		expect(await screen.findByText(WRONG)).toBeInTheDocument()
	})

	it("shows one message, not a stack, when the person fails twice in a row", async () => {
		post.mockResolvedValue(unauthorized as never)
		const hook = renderLogin()

		await signIn(hook)
		await signIn(hook)

		await waitFor(() => expect(screen.getAllByText(WRONG)).toHaveLength(1))
	})

	it("clears the old failure message once the next sign in works", async () => {
		const dismiss = vi.spyOn(toast, "dismiss")
		post.mockResolvedValueOnce(unauthorized as never).mockResolvedValueOnce(accepted as never)
		const hook = renderLogin()
		await signIn(hook)
		dismiss.mockClear()

		await signIn(hook)

		expect(dismiss).toHaveBeenCalledWith("login-error")
		expect(readToken()).toBe("token-baru")
	})

	it("clears the old failure message as soon as a new attempt starts", async () => {
		const dismiss = vi.spyOn(toast, "dismiss")
		post.mockReturnValueOnce(new Promise(() => undefined) as never)
		const hook = renderLogin()

		act(() => {
			hook.result.current.mutate(credentials)
		})

		await waitFor(() => expect(dismiss).toHaveBeenCalledWith("login-error"))
	})

	it("keeps the failure message when the sign in fails again, so nobody is left without an answer", async () => {
		post.mockResolvedValue(unauthorized as never)
		const hook = renderLogin()

		await signIn(hook)

		expect(await screen.findByText(WRONG)).toBeInTheDocument()
		expect(readToken()).toBeNull()
	})
})
