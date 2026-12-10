import { getRouteApi } from "@tanstack/react-router"
import { firstSelectedKey } from "@web/components/ui/data-table/selection-keys"
import { m } from "@web/libs/paraglide"
import {
	DASHBOARD_RANGE,
	DASHBOARD_RANGE_DAYS,
	type TDashboardRange,
} from "@web/routes/_authenticated/dashboard/_constants"
import type { Key } from "react-aria-components"

const dashboardRoute = getRouteApi("/_authenticated/dashboard/")

export function toRange(key: string): TDashboardRange {
	return Object.values(DASHBOARD_RANGE).find((range) => range === key) ?? DASHBOARD_RANGE.month
}

export function useDashboardRange() {
	const search = dashboardRoute.useSearch()
	const navigate = dashboardRoute.useNavigate()
	const select = (range: TDashboardRange) => navigate({ search: { range } })

	return {
		range: search.range,
		days: DASHBOARD_RANGE_DAYS[search.range],
		options: [
			{ id: DASHBOARD_RANGE.week, label: m.dashboard_range_week() },
			{ id: DASHBOARD_RANGE.month, label: m.dashboard_range_month() },
			{ id: DASHBOARD_RANGE.quarter, label: m.dashboard_range_quarter() },
		],
		select,
		selectKeys: (keys: Iterable<Key>) => select(toRange(firstSelectedKey(keys, search.range))),
	}
}
