import { render, screen } from "@testing-library/react"
import { DeltaChip } from "@web/components/ui/charts/delta-chip"
import { describe, expect, it } from "vitest"

describe("DeltaChip", () => {
	it.each([
		["up", "+56,5%", "bg-status-lime-background"],
		["down", "-27,3%", "bg-status-rose-background"],
		["flat", "0%", "bg-badge-neutral-background"],
		["new", "Baru", "bg-badge-new-background"],
	] as const)("paints a %s change with its own tone", (direction, label, tone) => {
		render(<DeltaChip direction={direction} label={label} />)

		expect(screen.getByText(label)).toHaveClass(tone)
	})
})
