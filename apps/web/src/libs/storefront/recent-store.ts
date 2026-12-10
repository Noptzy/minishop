import { createStore } from "@tanstack/react-store"

const STORAGE_KEY = "minishop:recent-products"

export const RECENT_LIMIT = 8

export type TRecentItem = {
	id: string
	name: string
	priceLabel: string
	imageUrl: string | undefined
}

export function isRecentItem(value: unknown): value is TRecentItem {
	if (typeof value !== "object" || value === null) return false
	const item = value as Record<string, unknown>
	return (
		typeof item.id === "string" &&
		typeof item.name === "string" &&
		typeof item.priceLabel === "string" &&
		(item.imageUrl === undefined || typeof item.imageUrl === "string")
	)
}

function readStored(): TRecentItem[] {
	try {
		const raw = window.localStorage.getItem(STORAGE_KEY)
		const parsed: unknown = raw === null ? [] : JSON.parse(raw)
		return Array.isArray(parsed) ? parsed.filter(isRecentItem).slice(0, RECENT_LIMIT) : []
	} catch {
		return []
	}
}

function writeStored(items: TRecentItem[]): void {
	try {
		window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
	} catch {
		return
	}
}

export const recentStore = createStore<{ items: TRecentItem[] }>({ items: readStored() })

export function pushRecent(item: TRecentItem): void {
	recentStore.setState((state) => ({
		items: [item, ...state.items.filter((entry) => entry.id !== item.id)].slice(0, RECENT_LIMIT),
	}))
	writeStored(recentStore.state.items)
}

export function clearRecent(): void {
	recentStore.setState(() => ({ items: [] }))
	writeStored([])
}
