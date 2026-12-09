export const ORDER_SORT_FIELD = {
	createdAt: "createdAt",
	total: "total",
} as const

export type TOrderSortField = (typeof ORDER_SORT_FIELD)[keyof typeof ORDER_SORT_FIELD]

export const ORDER_SORT_OPTION = {
	newest: "createdAt:desc",
	oldest: "createdAt:asc",
	totalHigh: "total:desc",
	totalLow: "total:asc",
} as const
