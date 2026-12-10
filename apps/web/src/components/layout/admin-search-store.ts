import { createStore } from "@tanstack/react-store"

export const adminSearchStore = createStore({ isOpen: false, query: "" })

export function openAdminSearch(): void {
	adminSearchStore.setState(() => ({ isOpen: true, query: "" }))
}

export function closeAdminSearch(): void {
	adminSearchStore.setState((state) => ({ ...state, isOpen: false }))
}

export function setAdminSearchOpen(isOpen: boolean): void {
	if (isOpen) openAdminSearch()
	else closeAdminSearch()
}

export function toggleAdminSearch(): void {
	setAdminSearchOpen(!adminSearchStore.state.isOpen)
}

export function setAdminSearchQuery(query: string): void {
	adminSearchStore.setState((state) => ({ ...state, query }))
}
