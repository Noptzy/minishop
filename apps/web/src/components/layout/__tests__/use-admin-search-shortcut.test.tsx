import { renderHook } from "@testing-library/react"
import { adminSearchStore, closeAdminSearch } from "@web/components/layout/admin-search-store"
import {
	isSearchShortcut,
	useAdminSearchShortcut,
} from "@web/components/layout/use-admin-search-shortcut"
import { beforeEach, describe, expect, it } from "vitest"

const press = (init: KeyboardEventInit): KeyboardEvent => {
	const event = new KeyboardEvent("keydown", { cancelable: true, ...init })
	window.dispatchEvent(event)
	return event
}

beforeEach(() => closeAdminSearch())

describe("isSearchShortcut", () => {
	const base = { key: "k", ctrlKey: false, metaKey: false, altKey: false, shiftKey: false }

	it("accepts Ctrl K and Cmd K in either case", () => {
		expect(isSearchShortcut({ ...base, ctrlKey: true })).toBe(true)
		expect(isSearchShortcut({ ...base, metaKey: true })).toBe(true)
		expect(isSearchShortcut({ ...base, ctrlKey: true, key: "K" })).toBe(true)
	})

	it("rejects a bare K and other modifier mixes", () => {
		expect(isSearchShortcut(base)).toBe(false)
		expect(isSearchShortcut({ ...base, ctrlKey: true, altKey: true })).toBe(false)
		expect(isSearchShortcut({ ...base, ctrlKey: true, shiftKey: true })).toBe(false)
		expect(isSearchShortcut({ ...base, ctrlKey: true, key: "j" })).toBe(false)
	})
})

describe("useAdminSearchShortcut", () => {
	it("toggles the search and stops the browser's own Ctrl K", () => {
		renderHook(() => useAdminSearchShortcut())

		const first = press({ key: "k", ctrlKey: true })
		expect(adminSearchStore.state.isOpen).toBe(true)
		expect(first.defaultPrevented).toBe(true)

		press({ key: "k", ctrlKey: true })
		expect(adminSearchStore.state.isOpen).toBe(false)
	})

	it("ignores other keys and leaves them alone", () => {
		renderHook(() => useAdminSearchShortcut())

		const event = press({ key: "a", ctrlKey: true })

		expect(adminSearchStore.state.isOpen).toBe(false)
		expect(event.defaultPrevented).toBe(false)
	})

	it("stops listening after it unmounts", () => {
		const { unmount } = renderHook(() => useAdminSearchShortcut())
		unmount()

		press({ key: "k", ctrlKey: true })

		expect(adminSearchStore.state.isOpen).toBe(false)
	})
})
