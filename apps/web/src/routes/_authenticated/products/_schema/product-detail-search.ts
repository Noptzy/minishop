import { REVIEW_SORT } from "@web/libs/storefront"
import { DASHBOARD_RANGE } from "@web/routes/_authenticated/dashboard/_constants"
import { PRODUCT_TAB } from "@web/routes/_authenticated/products/_constants"
import { z } from "zod"

const MIN_STARS = 1
const MAX_STARS = 5

export const productDetailSearchSchema = z.object({
	tab: z.enum(PRODUCT_TAB).default(PRODUCT_TAB.summary).catch(PRODUCT_TAB.summary),
	range: z.enum(DASHBOARD_RANGE).default(DASHBOARD_RANGE.month).catch(DASHBOARD_RANGE.month),
	rating: z.number().int().min(MIN_STARS).max(MAX_STARS).optional().catch(undefined),
	sort: z.enum(REVIEW_SORT).default(REVIEW_SORT.newest).catch(REVIEW_SORT.newest),
})

export type TProductDetailSearch = z.infer<typeof productDetailSearchSchema>

export type TProductReviewFilter = Pick<TProductDetailSearch, "rating" | "sort">
