import { createStore } from "@tanstack/react-store"

const DISMISSED_STORAGE_KEY = "minishop:tour-invite-dismissed"
const DISMISSED_VALUE = "1"

function readDismissed(): boolean {
	try {
		return localStorage.getItem(DISMISSED_STORAGE_KEY) === DISMISSED_VALUE
	} catch {
		return false
	}
}

export const tourInviteStore = createStore({ isDismissed: readDismissed() })

export function dismissTourInvite(): void {
	try {
		localStorage.setItem(DISMISSED_STORAGE_KEY, DISMISSED_VALUE)
	} catch {
		return
	} finally {
		tourInviteStore.setState(() => ({ isDismissed: true }))
	}
}
