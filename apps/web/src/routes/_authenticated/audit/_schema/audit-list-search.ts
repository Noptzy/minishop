import { baseListSearchSchema } from "@web/components/ui/data-table"
import { DATE_RANGE, SORT_ORDER } from "@web/libs/constant"
import { z } from "zod"

export const auditListSearchSchema = baseListSearchSchema.extend({
	order: z.enum(SORT_ORDER).default(SORT_ORDER.desc).catch(SORT_ORDER.desc),
	range: z.enum(DATE_RANGE).default(DATE_RANGE.week).catch(DATE_RANGE.week),
})

export type TAuditListSearch = z.infer<typeof auditListSearchSchema>
