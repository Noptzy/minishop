import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { HeroControls } from "@web/routes/_store/_components/home/hero-controls"
import { describe, expect, it, vi } from "vitest"

function setup(overrides: Partial<Parameters<typeof HeroControls>[0]> = {}) {
	const onSelect = vi.fn()
	const onToggle = vi.fn()
	render(
		<HeroControls
			slideIds={["a", "b", "c", "d"]}
			index={1}
			isPlaying
			onSelect={onSelect}
			onToggle={onToggle}
			{...overrides}
		/>,
	)
	return { onSelect, onToggle }
}

describe("HeroControls", () => {
	it("has one numbered dot per slide and marks the current one", () => {
		setup()

		expect(screen.getAllByRole("button", { name: /Tampilkan slide/ })).toHaveLength(4)
		expect(screen.getByRole("button", { name: "Tampilkan slide 2" })).toHaveAttribute(
			"aria-current",
			"true",
		)
		expect(screen.getByRole("button", { name: "Tampilkan slide 1" })).toHaveAttribute(
			"aria-current",
			"false",
		)
	})

	it("jumps to the slide of the dot that was clicked", async () => {
		const { onSelect } = setup()

		await userEvent.click(screen.getByRole("button", { name: "Tampilkan slide 4" }))

		expect(onSelect).toHaveBeenCalledWith(3)
	})

	it("offers to pause while playing and to play while paused", async () => {
		const first = setup()
		await userEvent.click(screen.getByRole("button", { name: "Jeda pergantian slide" }))
		expect(first.onToggle).toHaveBeenCalledTimes(1)
	})

	it("shows the play button once paused", () => {
		setup({ isPlaying: false })

		expect(screen.getByRole("button", { name: "Putar pergantian slide" })).toBeInTheDocument()
		expect(screen.queryByRole("button", { name: "Jeda pergantian slide" })).not.toBeInTheDocument()
	})

	it("renders only the pause button when there are no slides", () => {
		setup({ slideIds: [], index: 0 })

		expect(screen.queryAllByRole("button", { name: /Tampilkan slide/ })).toHaveLength(0)
		expect(screen.getAllByRole("button")).toHaveLength(1)
	})
})
