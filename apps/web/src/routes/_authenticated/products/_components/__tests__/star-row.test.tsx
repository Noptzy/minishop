import { render, screen } from "@testing-library/react"
import { StarRow } from "@web/routes/_authenticated/products/_components/star-row"
import { describe, expect, it } from "vitest"

describe("StarRow", () => {
	it("is read as one image with a spoken rating", () => {
		render(<StarRow filled={3} label="3 dari 5 bintang" />)

		const stars = screen.getByRole("img", { name: "3 dari 5 bintang" })
		expect(stars.querySelectorAll("svg")).toHaveLength(5)
	})

	it("never draws more or fewer than five stars", () => {
		const { container: over } = render(<StarRow filled={9} label="lebih" />)
		const { container: under } = render(<StarRow filled={-2} label="kurang" />)

		expect(over.querySelectorAll("svg")).toHaveLength(5)
		expect(under.querySelectorAll("svg")).toHaveLength(5)
	})
})
