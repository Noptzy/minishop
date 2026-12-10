import { SEARCH_MIN_LENGTH } from "@web/libs/constant"
import { z } from "zod"

export const CATALOG_SORT = {
	newest: "createdAt:desc",
	bestSelling: "sold:desc",
	priceLow: "price:asc",
	priceHigh: "price:desc",
	nameAsc: "name:asc",
} as const

export type TCatalogSort = (typeof CATALOG_SORT)[keyof typeof CATALOG_SORT]

export const ALL_CATEGORIES = "all"
const MAX_QUERY_LENGTH = 100

function toSearchTerm(value: string): string {
	const trimmed = value.trim()
	return trimmed.length < SEARCH_MIN_LENGTH ? "" : trimmed
}
export const MAX_FILTER_PRICE = 1_000_000_000

const priceField = z.number().int().min(0).max(MAX_FILTER_PRICE).optional().catch(undefined)

export const catalogSearchSchema = z.object({
	page: z.number().int().min(1).default(1).catch(1),
	q: z.string().max(MAX_QUERY_LENGTH).transform(toSearchTerm).default("").catch(""),
	category: z.string().max(80).default(ALL_CATEGORIES).catch(ALL_CATEGORIES),
	sort: z.enum(CATALOG_SORT).default(CATALOG_SORT.newest).catch(CATALOG_SORT.newest),
	minPrice: priceField,
	maxPrice: priceField,
	minRating: z.number().int().min(1).max(5).optional().catch(undefined),
	inStock: z.literal(true).optional().catch(undefined),
})

export type TCatalogSearch = z.infer<typeof catalogSearchSchema>

const SORT_FIELDS = { createdAt: "createdAt", sold: "sold", price: "price", name: "name" } as const

export function toApiSort(sort: TCatalogSort): {
	sort: (typeof SORT_FIELDS)[keyof typeof SORT_FIELDS]
	order: "asc" | "desc"
} {
	const [field, order] = sort.split(":")
	return {
		sort: Object.values(SORT_FIELDS).find((value) => value === field) ?? SORT_FIELDS.createdAt,
		order: order === "asc" ? "asc" : "desc",
	}
}
