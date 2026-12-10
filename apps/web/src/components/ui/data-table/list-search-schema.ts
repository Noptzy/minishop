import { DEFAULT_PAGE_SIZE } from "@web/libs/constant"
import { z } from "zod"

const MAX_SEARCH_LENGTH = 100

export const pageSizeSchema = z
	.union([z.literal(10), z.literal(20), z.literal(50), z.literal(100)])
	.default(DEFAULT_PAGE_SIZE)
	.catch(DEFAULT_PAGE_SIZE)

export const baseListSearchSchema = z.object({
	page: z.number().int().min(1).default(1).catch(1),
	pageSize: pageSizeSchema,
	q: z.string().max(MAX_SEARCH_LENGTH).default("").catch(""),
})

export type TBaseListSearch = z.infer<typeof baseListSearchSchema>
