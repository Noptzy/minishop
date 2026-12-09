import { createStore } from "@tanstack/react-store"

const COLLAPSED_STORAGE_KEY = "minishop:sidebar-collapsed"
const COLLAPSED_VALUE = "1"

function readCollapsed(): boolean {
	try {
		return localStorage.getItem(COLLAPSED_STORAGE_KEY) === COLLAPSED_VALUE
	} catch {
		return false
	}
}

function saveCollapsed(isCollapsed: boolean): void {
	try {
		if (isCollapsed) localStorage.setItem(COLLAPSED_STORAGE_KEY, COLLAPSED_VALUE)
		else localStorage.removeItem(COLLAPSED_STORAGE_KEY)
	} catch {
		return
	}
}

export const layoutStore = createStore({
	isSidebarCollapsed: readCollapsed(),
	isMobileNavOpen: false,
})

export function toggleSidebar(): void {
	const isSidebarCollapsed = !layoutStore.state.isSidebarCollapsed
	saveCollapsed(isSidebarCollapsed)
	layoutStore.setState((state) => ({ ...state, isSidebarCollapsed }))
}

export function setMobileNavOpen(isMobileNavOpen: boolean): void {
	layoutStore.setState((state) => ({ ...state, isMobileNavOpen }))
}
