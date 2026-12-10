import { getRouteApi } from "@tanstack/react-router"
import { m } from "@web/libs/paraglide"
import {
	DASHBOARD_RANGE,
	DASHBOARD_RANGE_DAYS,
	type TDashboardRange,
} from "@web/routes/_authenticated/dashboard/_constants"

const dashboardRoute = getRouteApi("/_authenticated/dashboard/")

export function useDashboardRange() {
	const search = dashboardRoute.useSearch()
	const navigate = dashboardRoute.useNavigate()

	return {
		range: search.range,
		days: DASHBOARD_RANGE_DAYS[search.range],
		options: [
			{ id: DASHBOARD_RANGE.week, label: m.dashboard_range_week() },
			{ id: DASHBOARD_RANGE.month, label: m.dashboard_range_month() },
			{ id: DASHBOARD_RANGE.quarter, label: m.dashboard_range_quarter() },
		],
		select: (range: TDashboardRange) => navigate({ search: { range } }),
	}
}
