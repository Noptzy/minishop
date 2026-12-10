export const PRODUCT_TAB = {
	summary: "summary",
	reviews: "reviews",
	orders: "orders",
	history: "history",
} as const

export type TProductTab = (typeof PRODUCT_TAB)[keyof typeof PRODUCT_TAB]

export const PRODUCT_ACTIVITY_PAGE_SIZE = "10"

export const RATING_LEVELS = [5, 4, 3, 2, 1] as const
