import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useAppForm } from "@web/components/ui/form/app-form"
import type { ReactElement } from "react"
import { describe, expect, it } from "vitest"

function PasswordFormHarness(): ReactElement {
	const form = useAppForm({ defaultValues: { password: "" } })

	return (
		<form
			onSubmit={(event) => {
				event.preventDefault()
				void form.handleSubmit()
			}}
		>
			<form.AppField name="password">
				{(field) => <field.FieldPassword label="Password" autoComplete="current-password" />}
			</form.AppField>
			<button type="submit">Kirim</button>
		</form>
	)
}

function passwordInput(): HTMLElement {
	return screen.getByLabelText("Password", { selector: "input" })
}

describe("FieldPassword", () => {
	it("renders inside AppField without needing the form component context", () => {
		render(<PasswordFormHarness />)

		expect(passwordInput()).toBeInTheDocument()
	})

	it("starts masked and exposes the reveal button as a pressed toggle", async () => {
		render(<PasswordFormHarness />)

		const input = passwordInput()
		const toggle = screen.getByRole("button", { name: "Tampilkan password" })

		expect(input).toHaveAttribute("type", "password")
		expect(toggle).toHaveAttribute("aria-pressed", "false")

		await userEvent.click(toggle)

		expect(input).toHaveAttribute("type", "text")
		expect(screen.getByRole("button", { name: "Sembunyikan password" })).toHaveAttribute(
			"aria-pressed",
			"true",
		)
	})

	it("masks the password again after the form is submitted", async () => {
		render(<PasswordFormHarness />)

		await userEvent.click(screen.getByRole("button", { name: "Tampilkan password" }))
		expect(passwordInput()).toHaveAttribute("type", "text")

		await userEvent.click(screen.getByRole("button", { name: "Kirim" }))

		expect(passwordInput()).toHaveAttribute("type", "password")
	})

	it("keeps what the user typed when toggling visibility", async () => {
		render(<PasswordFormHarness />)

		await userEvent.type(passwordInput(), "rahasia-123")
		await userEvent.click(screen.getByRole("button", { name: "Tampilkan password" }))

		expect(passwordInput()).toHaveValue("rahasia-123")
	})
})
