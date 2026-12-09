export const REVIEW_SORT = {
	newest: "newest",
	highest: "highest",
	lowest: "lowest",
} as const

export type TReviewSort = (typeof REVIEW_SORT)[keyof typeof REVIEW_SORT]

export const REVIEW_SORT_VALUES = [
	REVIEW_SORT.newest,
	REVIEW_SORT.highest,
	REVIEW_SORT.lowest,
] as const

type TReviewSortQuery = { sort: "createdAt" | "rating"; order: "asc" | "desc" }

const REVIEW_SORT_QUERY: Record<TReviewSort, TReviewSortQuery> = {
	[REVIEW_SORT.newest]: { sort: "createdAt", order: "desc" },
	[REVIEW_SORT.highest]: { sort: "rating", order: "desc" },
	[REVIEW_SORT.lowest]: { sort: "rating", order: "asc" },
}

export function toReviewSortQuery(sort: TReviewSort): TReviewSortQuery {
	return REVIEW_SORT_QUERY[sort]
}
