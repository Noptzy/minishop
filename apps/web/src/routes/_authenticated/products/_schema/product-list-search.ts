import { baseListSearchSchema } from "@web/components/ui/data-table"
import { SORT_ORDER } from "@web/libs/constant"
import {
	ALL_CATEGORIES,
	PRODUCT_SORT_FIELD,
	PRODUCT_TRASHED,
} from "@web/routes/_authenticated/products/_constants"
import { z } from "zod"

export const productListSearchSchema = baseListSearchSchema.extend({
	sort: z
		.enum(PRODUCT_SORT_FIELD)
		.default(PRODUCT_SORT_FIELD.createdAt)
		.catch(PRODUCT_SORT_FIELD.createdAt),
	order: z.enum(SORT_ORDER).default(SORT_ORDER.desc).catch(SORT_ORDER.desc),
	category: z.string().max(80).default(ALL_CATEGORIES).catch(ALL_CATEGORIES),
	trashed: z.enum(PRODUCT_TRASHED).default(PRODUCT_TRASHED.without).catch(PRODUCT_TRASHED.without),
})

export type TProductListSearch = z.infer<typeof productListSearchSchema>
