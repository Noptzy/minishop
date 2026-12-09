import { DASHBOARD_RANGE } from "@web/routes/_authenticated/dashboard/_constants"
import { z } from "zod"

export const dashboardSearchSchema = z.object({
	range: z.enum(DASHBOARD_RANGE).default(DASHBOARD_RANGE.month).catch(DASHBOARD_RANGE.month),
})

export type TDashboardSearch = z.infer<typeof dashboardSearchSchema>
