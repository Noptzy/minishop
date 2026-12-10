import { render } from "@testing-library/react"
import { HeroSlide } from "@web/routes/_store/_components/home/hero-slide"
import type { THeroSlide } from "@web/routes/_store/_hooks/to-home"
import type { ReactNode } from "react"
import { describe, expect, it, vi } from "vitest"

vi.mock("@tanstack/react-router", () => ({
	Link: (props: { children: ReactNode; to: string }) => <a href={props.to}>{props.children}</a>,
}))

vi.mock("@web/routes/_store/_components/home/hero-media", () => ({ HeroMedia: () => null }))

function slide(overrides: Partial<THeroSlide> = {}): THeroSlide {
	return {
		id: "fashion",
		slug: "fashion",
		name: "Rumah Tangga Dan Perlengkapan Dapur",
		countLabel: "3 produk",
		cards: [],
		media: { videoUrl: "/store/hero/fashion.mp4", posterUrl: "/store/hero/fashion.webp" },
		fallbackImageUrl: undefined,
		...overrides,
	}
}

function titleOf(container: HTMLElement): HTMLElement {
	const title = container.querySelector("p")
	if (title === null) throw new Error("The giant title is missing")
	return title
}

describe("HeroSlide title", () => {
	it("sits above the two-row button area on a phone so the button never covers it", () => {
		const { container } = render(
			<HeroSlide slide={slide()} direction={1} isLead={false} isPlaying={false} />,
		)

		expect(titleOf(container)).toHaveClass("bottom-32", "sm:bottom-24")
	})

	it("is bound on both sides so a long category name wraps instead of running out of the card", () => {
		const { container } = render(
			<HeroSlide slide={slide()} direction={1} isLead={false} isPlaying={false} />,
		)

		expect(titleOf(container)).toHaveClass("start-6", "end-6", "sm:start-10", "sm:end-10")
	})

	it("shows the category name once as the giant title", () => {
		const { container } = render(
			<HeroSlide slide={slide({ name: "Fashion" })} direction={-1} isLead isPlaying />,
		)

		expect(titleOf(container)).toHaveTextContent("Fashion")
	})
})
