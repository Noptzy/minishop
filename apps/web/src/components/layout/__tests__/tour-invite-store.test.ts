import { afterEach, describe, expect, it, vi } from "vitest"

const KEY = "minishop:tour-invite-dismissed"

async function freshStore() {
	vi.resetModules()
	return import("@web/components/layout/tour-invite-store")
}

afterEach(() => {
	vi.restoreAllMocks()
	localStorage.clear()
})

describe("tourInviteStore", () => {
	it("shows the invite to someone who never closed it", async () => {
		const { tourInviteStore } = await freshStore()

		expect(tourInviteStore.state.isDismissed).toBe(false)
	})

	it("remembers a closed invite across reloads", async () => {
		const first = await freshStore()
		first.dismissTourInvite()

		expect(first.tourInviteStore.state.isDismissed).toBe(true)
		expect(localStorage.getItem(KEY)).toBe("1")
		expect((await freshStore()).tourInviteStore.state.isDismissed).toBe(true)
	})

	it("still hides the invite for this visit when storage is blocked", async () => {
		vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
			throw new Error("blocked")
		})
		vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
			throw new Error("blocked")
		})
		const { dismissTourInvite, tourInviteStore } = await freshStore()

		expect(tourInviteStore.state.isDismissed).toBe(false)
		dismissTourInvite()
		expect(tourInviteStore.state.isDismissed).toBe(true)
	})
})
