import { createStore } from "@tanstack/react-store"

export const loginMediaStore = createStore({ isPaused: false })

export function setLoginMediaPaused(isPaused: boolean): void {
	loginMediaStore.setState(() => ({ isPaused }))
}
