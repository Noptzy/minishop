import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useAppForm } from "@web/components/ui/form/app-form"
import type { ReactElement } from "react"
import { describe, expect, it, vi } from "vitest"

type THarnessProps = { initial?: string; onValue?: (value: string) => void }

function Harness(props: THarnessProps): ReactElement {
	const form = useAppForm({ defaultValues: { price: props.initial ?? "" } })

	return (
		<form.AppField name="price">
			{(field) => {
				props.onValue?.(field.state.value)
				return <field.FieldInput label="Harga" inputMode="numeric" isThousandsGrouped />
			}}
		</form.AppField>
	)
}

describe("FieldInput with grouped thousands", () => {
	it("shows the stored digits with a dot every three", () => {
		render(<Harness initial="90000" />)

		expect(screen.getByLabelText("Harga")).toHaveValue("90.000")
	})

	it("groups while the user types but stores only digits", async () => {
		const onValue = vi.fn()
		render(<Harness onValue={onValue} />)

		await userEvent.type(screen.getByLabelText("Harga"), "1250000")

		expect(screen.getByLabelText("Harga")).toHaveValue("1.250.000")
		expect(onValue).toHaveBeenLastCalledWith("1250000")
	})

	it("ignores letters and signs the user types", async () => {
		render(<Harness />)

		await userEvent.type(screen.getByLabelText("Harga"), "a-9,5x0")

		expect(screen.getByLabelText("Harga")).toHaveValue("950")
	})

	it("can be emptied completely", async () => {
		render(<Harness initial="500" />)

		await userEvent.clear(screen.getByLabelText("Harga"))

		expect(screen.getByLabelText("Harga")).toHaveValue("")
	})

	it("shows a pasted dotted number as the same grouped number", async () => {
		render(<Harness />)

		await userEvent.click(screen.getByLabelText("Harga"))
		await userEvent.paste("85.000")

		expect(screen.getByLabelText("Harga")).toHaveValue("85.000")
	})
})
