export const PRODUCT_SORT_FIELD = {
	createdAt: "createdAt",
	updatedAt: "updatedAt",
	name: "name",
	price: "price",
	stock: "stock",
} as const

export type TProductSortField = (typeof PRODUCT_SORT_FIELD)[keyof typeof PRODUCT_SORT_FIELD]

export const PRODUCT_SORT_OPTION = {
	newest: "createdAt:desc",
	oldest: "createdAt:asc",
	priceHigh: "price:desc",
	priceLow: "price:asc",
	stockMost: "stock:desc",
	stockLeast: "stock:asc",
	nameAsc: "name:asc",
	nameDesc: "name:desc",
} as const

export type TProductSortOption = (typeof PRODUCT_SORT_OPTION)[keyof typeof PRODUCT_SORT_OPTION]

export const NUMERIC_SORT_FIELDS: TProductSortField[] = [
	PRODUCT_SORT_FIELD.price,
	PRODUCT_SORT_FIELD.stock,
	PRODUCT_SORT_FIELD.createdAt,
	PRODUCT_SORT_FIELD.updatedAt,
]
