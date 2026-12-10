export const TOUR_TARGET = {
	nav: "nav",
	search: "search",
	theme: "theme",
	range: "range",
	stats: "stats",
	charts: "charts",
	productCreate: "product-create",
	productFilters: "product-filters",
	productList: "product-list",
	orderFilters: "order-filters",
	orderList: "order-list",
} as const

export type TTourTarget = (typeof TOUR_TARGET)[keyof typeof TOUR_TARGET]

export function tourSelector(target: TTourTarget): string {
	return `[data-tour="${target}"]`
}

export function tourAnchor(target: TTourTarget): { "data-tour": TTourTarget } {
	return { "data-tour": target }
}
