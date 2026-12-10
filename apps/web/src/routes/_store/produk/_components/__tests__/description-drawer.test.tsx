import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { DescriptionDrawer } from "@web/routes/_store/produk/_components/description-drawer"
import { toDescriptionBlocks } from "@web/routes/_store/produk/_hooks/to-description-blocks"
import { describe, expect, it } from "vitest"

const TEXT = "Paragraf pertama yang panjang.\n\nBahan: Katun combed\nPotongan: Regular fit"

function setup(description = TEXT) {
	render(
		<DescriptionDrawer
			title="Deskripsi"
			readMoreLabel="Baca selengkapnya"
			closeLabel="Tutup deskripsi"
			blocks={toDescriptionBlocks(description)}
		/>,
	)
}

describe("DescriptionDrawer", () => {
	it("shows only the button until it is asked to open", () => {
		setup()

		expect(screen.getByRole("button", { name: "Baca selengkapnya" })).toBeInTheDocument()
		expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
	})

	it("opens a panel with the whole description, paragraphs and facts", async () => {
		setup()

		await userEvent.click(screen.getByRole("button", { name: "Baca selengkapnya" }))

		const dialog = await screen.findByRole("dialog", { name: "Deskripsi" })
		expect(within(dialog).getByRole("heading", { name: "Deskripsi" })).toBeInTheDocument()
		expect(within(dialog).getByText("Paragraf pertama yang panjang.")).toBeInTheDocument()
		expect(within(dialog).getByText("Bahan:")).toBeInTheDocument()
		expect(within(dialog).getByText("Regular fit")).toBeInTheDocument()
	})

	it("shows headings and bullet points of a structured description", async () => {
		setup("# Keunggulan\n\n- Tahan air\n- Ringan\n\nBahan: Nilon")

		await userEvent.click(screen.getByRole("button", { name: "Baca selengkapnya" }))

		const dialog = await screen.findByRole("dialog", { name: "Deskripsi" })
		expect(within(dialog).getByRole("heading", { name: "Keunggulan" })).toBeInTheDocument()
		expect(
			within(dialog)
				.getAllByRole("listitem")
				.map((item) => item.textContent),
		).toEqual(["Tahan air", "Ringan"])
		expect(within(dialog).getByText("Nilon")).toBeInTheDocument()
	})

	it("closes with the close button", async () => {
		setup()
		await userEvent.click(screen.getByRole("button", { name: "Baca selengkapnya" }))

		await userEvent.click(await screen.findByRole("button", { name: "Tutup deskripsi" }))

		expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
	})

	it("closes with Escape", async () => {
		setup()
		await userEvent.click(screen.getByRole("button", { name: "Baca selengkapnya" }))
		await screen.findByRole("dialog")

		await userEvent.keyboard("{Escape}")

		expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
	})

	it("opens a panel with just the title for an empty description instead of crashing", async () => {
		setup("")

		await userEvent.click(screen.getByRole("button", { name: "Baca selengkapnya" }))

		expect(await screen.findByRole("heading", { name: "Deskripsi" })).toBeInTheDocument()
	})

	it("shows markup as plain text", async () => {
		setup("<b>tebal</b>")

		await userEvent.click(screen.getByRole("button", { name: "Baca selengkapnya" }))

		expect(await screen.findByText("<b>tebal</b>")).toBeInTheDocument()
	})
})
