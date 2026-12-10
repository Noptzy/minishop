import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { PhotoDropzone } from "@web/components/ui/form/photo-dropzone"
import { describe, expect, it, vi } from "vitest"

const user = userEvent.setup({ applyAccept: false })

function renderZone(props: Partial<Parameters<typeof PhotoDropzone>[0]> = {}) {
	const onFiles = vi.fn()
	render(
		<PhotoDropzone
			title="Seret foto ke sini"
			hint="JPG, PNG, atau WebP"
			actionLabel="Pilih foto"
			acceptedTypes={["image/jpeg", "image/png"]}
			onFiles={onFiles}
			{...props}
		/>,
	)
	return { onFiles, input: document.querySelector<HTMLInputElement>('input[type="file"]') }
}

describe("PhotoDropzone", () => {
	it("shows the title, the hint and a button to pick files", () => {
		renderZone()

		expect(screen.getByText("Seret foto ke sini")).toBeInTheDocument()
		expect(screen.getByText("JPG, PNG, atau WebP")).toBeInTheDocument()
		expect(screen.getByRole("button", { name: "Pilih foto" })).toBeInTheDocument()
	})

	it("lets the file picker choose several photos and only the allowed types", () => {
		const { input } = renderZone()

		expect(input).toHaveAttribute("multiple")
		expect(input).toHaveAttribute("accept", "image/jpeg,image/png")
	})

	it("hands the chosen files to the caller", async () => {
		const { onFiles, input } = renderZone()
		const a = new File(["a"], "a.jpg", { type: "image/jpeg" })
		const b = new File(["b"], "b.png", { type: "image/png" })

		await user.upload(input as HTMLInputElement, [a, b])

		expect(onFiles).toHaveBeenCalledWith([a, b])
	})

	it("does nothing when the picker is closed without a choice", async () => {
		const { onFiles, input } = renderZone()

		await user.upload(input as HTMLInputElement, [])

		expect(onFiles).not.toHaveBeenCalled()
	})

	it("blocks the picker while disabled", () => {
		renderZone({ isDisabled: true })

		expect(screen.getByRole("button", { name: "Pilih foto" })).toBeDisabled()
	})
})
