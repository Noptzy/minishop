import { act, render, screen } from "@testing-library/react"
import { STICKY_TOP_PX, useIsStuck } from "@web/components/store/use-is-stuck"
import type { ReactElement } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

type TObserverCallback = (entries: Array<{ isIntersecting: boolean }>) => void

let callback: TObserverCallback | null = null
let options: IntersectionObserverInit | undefined
const disconnect = vi.fn()

class FakeObserver {
	constructor(handler: TObserverCallback, init?: IntersectionObserverInit) {
		callback = handler
		options = init
	}
	observe = vi.fn()
	disconnect = disconnect
}

function Probe(): ReactElement {
	const view = useIsStuck()
	return (
		<div>
			<div ref={view.sentinel} />
			<span>{view.isStuck ? "menempel" : "bebas"}</span>
		</div>
	)
}

describe("useIsStuck", () => {
	beforeEach(() => {
		callback = null
		options = undefined
		disconnect.mockClear()
		vi.stubGlobal("IntersectionObserver", FakeObserver)
	})

	afterEach(() => {
		vi.unstubAllGlobals()
	})

	it("starts free so nothing is drawn before the page is scrolled", () => {
		render(<Probe />)

		expect(screen.getByText("bebas")).toBeInTheDocument()
	})

	it("watches from just under the sticky header", () => {
		render(<Probe />)

		expect(options?.rootMargin).toBe(`-${STICKY_TOP_PX}px 0px 0px 0px`)
	})

	it("reports stuck once the sentinel scrolls out and free again when it returns", () => {
		render(<Probe />)

		act(() => callback?.([{ isIntersecting: false }]))
		expect(screen.getByText("menempel")).toBeInTheDocument()

		act(() => callback?.([{ isIntersecting: true }]))
		expect(screen.getByText("bebas")).toBeInTheDocument()
	})

	it("ignores an empty batch of entries instead of crashing", () => {
		render(<Probe />)

		act(() => callback?.([]))

		expect(screen.getByText("bebas")).toBeInTheDocument()
	})

	it("stops watching when the component goes away", () => {
		const { unmount } = render(<Probe />)

		unmount()

		expect(disconnect).toHaveBeenCalledTimes(1)
	})

	it("stays free in a browser without IntersectionObserver", () => {
		vi.stubGlobal("IntersectionObserver", undefined)

		render(<Probe />)

		expect(screen.getByText("bebas")).toBeInTheDocument()
	})
})
