export const PRODUCT_TRASHED = {
	without: "without",
	only: "only",
	with: "with",
} as const

export type TProductTrashed = (typeof PRODUCT_TRASHED)[keyof typeof PRODUCT_TRASHED]

export const ALL_CATEGORIES = "all"
