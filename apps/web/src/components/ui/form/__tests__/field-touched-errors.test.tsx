import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useAppForm } from "@web/components/ui/form/app-form"
import type { ReactElement } from "react"
import { describe, expect, it } from "vitest"
import { z } from "zod"

const schema = z.object({
	name: z.string().trim().min(1, "Nama wajib diisi"),
	address: z.string().trim().min(1, "Alamat wajib diisi"),
})

function Harness(): ReactElement {
	const form = useAppForm({
		defaultValues: { name: "", address: "" },
		validators: { onChange: schema, onSubmit: schema },
	})

	return (
		<form
			noValidate
			onSubmit={(event) => {
				event.preventDefault()
				void form.handleSubmit()
			}}
		>
			<form.AppField name="name">{(field) => <field.FieldInput label="Nama" />}</form.AppField>
			<form.AppField name="address">
				{(field) => <field.FieldTextarea label="Alamat" />}
			</form.AppField>
			<button type="submit">Kirim</button>
		</form>
	)
}

describe("form errors only appear for fields the user touched", () => {
	it("does not shout at the address field while the user is still filling the name", async () => {
		render(<Harness />)

		await userEvent.type(screen.getByLabelText("Nama"), "Budi")
		await userEvent.tab()

		expect(screen.queryByText("Alamat wajib diisi")).not.toBeInTheDocument()
		expect(screen.queryByText("Nama wajib diisi")).not.toBeInTheDocument()
	})

	it("shows the error of the field the user left empty", async () => {
		render(<Harness />)

		await userEvent.click(screen.getByLabelText("Nama"))
		await userEvent.tab()

		expect(await screen.findByText("Nama wajib diisi")).toBeInTheDocument()
		expect(screen.queryByText("Alamat wajib diisi")).not.toBeInTheDocument()
	})

	it("clears a stale error the moment the user starts typing a valid value", async () => {
		render(<Harness />)

		await userEvent.click(screen.getByLabelText("Alamat"))
		await userEvent.tab()
		expect(await screen.findByText("Alamat wajib diisi")).toBeInTheDocument()

		await userEvent.type(screen.getByLabelText("Alamat"), "J")

		expect(screen.queryByText("Alamat wajib diisi")).not.toBeInTheDocument()
	})

	it("shows every missing field after a submit attempt", async () => {
		render(<Harness />)

		await userEvent.click(screen.getByRole("button", { name: "Kirim" }))

		expect(await screen.findByText("Nama wajib diisi")).toBeInTheDocument()
		expect(await screen.findByText("Alamat wajib diisi")).toBeInTheDocument()
	})
})
