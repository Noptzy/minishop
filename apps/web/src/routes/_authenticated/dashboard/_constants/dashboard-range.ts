export const DASHBOARD_RANGE = {
	week: "7d",
	month: "30d",
	quarter: "90d",
} as const

export type TDashboardRange = (typeof DASHBOARD_RANGE)[keyof typeof DASHBOARD_RANGE]

export const DASHBOARD_RANGE_DAYS: Record<TDashboardRange, number> = {
	[DASHBOARD_RANGE.week]: 7,
	[DASHBOARD_RANGE.month]: 30,
	[DASHBOARD_RANGE.quarter]: 90,
}

export const DASHBOARD_LIST_ROWS = 5
export const X_LABEL_SLOTS = 6
