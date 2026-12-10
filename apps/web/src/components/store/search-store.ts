import { createStore } from "@tanstack/react-store"

export const MIN_TERM_LENGTH = 2

export const searchStore = createStore({ draft: "", term: "" })

export function setSearchDraft(draft: string): void {
	searchStore.setState((state) => ({ ...state, draft }))
}

export function setSearchTerm(term: string): void {
	searchStore.setState((state) => ({ ...state, term: term.trim() }))
}

export function resetSearch(): void {
	searchStore.setState(() => ({ draft: "", term: "" }))
}
