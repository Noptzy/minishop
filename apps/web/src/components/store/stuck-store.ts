import { createStore } from "@tanstack/react-store"

export const stuckStore = createStore({ isStuck: false })

export function setStuck(isStuck: boolean): void {
	stuckStore.setState(() => ({ isStuck }))
}
