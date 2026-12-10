import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { ThemeIconButton } from "@web/components/ui/theme-icon-button"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

function setLight(): void {
	document.documentElement.classList.remove("dark")
	window.localStorage.clear()
}

beforeEach(() => {
	setLight()
	vi.stubGlobal("matchMedia", () => ({
		matches: true,
		addEventListener: () => undefined,
		removeEventListener: () => undefined,
	}))
})
afterEach(() => {
	setLight()
	vi.unstubAllGlobals()
})

describe("ThemeIconButton", () => {
	it("is one icon button that offers the other theme, not a slider", () => {
		render(<ThemeIconButton />)

		expect(screen.getAllByRole("button")).toHaveLength(1)
		expect(screen.getByRole("button", { name: "Pakai mode gelap" })).toHaveAttribute(
			"aria-pressed",
			"false",
		)
	})

	it("switches to dark with one click and offers light afterwards", async () => {
		render(<ThemeIconButton />)

		await userEvent.click(screen.getByRole("button", { name: "Pakai mode gelap" }))

		expect(document.documentElement).toHaveClass("dark")
		expect(screen.getByRole("button", { name: "Pakai mode terang" })).toHaveAttribute(
			"aria-pressed",
			"true",
		)
		expect(window.localStorage.getItem("boardui:theme")).toBe("dark")
	})

	it("switches back to light with a second click", async () => {
		render(<ThemeIconButton />)

		await userEvent.click(screen.getByRole("button", { name: "Pakai mode gelap" }))
		await userEvent.click(screen.getByRole("button", { name: "Pakai mode terang" }))

		expect(document.documentElement).not.toHaveClass("dark")
		expect(window.localStorage.getItem("boardui:theme")).toBe("light")
	})

	it("works from the keyboard too", async () => {
		render(<ThemeIconButton />)
		screen.getByRole("button", { name: "Pakai mode gelap" }).focus()

		await userEvent.keyboard("{Enter}")

		expect(document.documentElement).toHaveClass("dark")
	})

	it("starts in dark when the page is already dark", () => {
		document.documentElement.classList.add("dark")

		render(<ThemeIconButton />)

		expect(screen.getByRole("button", { name: "Pakai mode terang" })).toBeInTheDocument()
	})

	it("keeps two buttons in sync when both are on the page", async () => {
		render(
			<>
				<ThemeIconButton />
				<ThemeIconButton />
			</>,
		)

		await userEvent.click(screen.getAllByRole("button", { name: "Pakai mode gelap" })[0] as Element)

		expect(screen.getAllByRole("button", { name: "Pakai mode terang" })).toHaveLength(2)
	})
})
