import { REVIEW_SORT, REVIEW_SORT_VALUES } from "@web/libs/storefront"
import { z } from "zod"

export const detailSearchSchema = z.object({
	rating: z.number().int().min(1).max(5).optional().catch(undefined),
	reviewPage: z.number().int().min(1).default(1).catch(1),
	reviewSort: z.enum(REVIEW_SORT_VALUES).default(REVIEW_SORT.newest).catch(REVIEW_SORT.newest),
})

export type TDetailSearch = z.infer<typeof detailSearchSchema>
