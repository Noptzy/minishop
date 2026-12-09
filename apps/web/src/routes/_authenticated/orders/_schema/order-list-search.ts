import { baseListSearchSchema } from "@web/components/ui/data-table"
import { DATE_RANGE, SORT_ORDER } from "@web/libs/constant"
import { ORDER_SORT_FIELD } from "@web/routes/_authenticated/orders/_constants"
import { z } from "zod"

export const orderListSearchSchema = baseListSearchSchema.extend({
	sort: z
		.enum(ORDER_SORT_FIELD)
		.default(ORDER_SORT_FIELD.createdAt)
		.catch(ORDER_SORT_FIELD.createdAt),
	order: z.enum(SORT_ORDER).default(SORT_ORDER.desc).catch(SORT_ORDER.desc),
	range: z.enum(DATE_RANGE).default(DATE_RANGE.all).catch(DATE_RANGE.all),
})

export type TOrderListSearch = z.infer<typeof orderListSearchSchema>
