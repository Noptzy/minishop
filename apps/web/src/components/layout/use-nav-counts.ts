import { useQuery } from "@tanstack/react-query"
import { toNavCounts } from "@web/components/layout/to-nav-counts"
import { PERMISSIONS, useAuth } from "@web/libs/auth"
import { dashboardSummaryQueryOptions } from "@web/routes/_authenticated/dashboard/_apis"
import { DASHBOARD_RANGE } from "@web/routes/_authenticated/dashboard/_constants"

export function useNavCounts() {
	const auth = useAuth()
	const summary = useQuery({
		...dashboardSummaryQueryOptions(DASHBOARD_RANGE.month),
		throwOnError: false,
		enabled: auth.hasPermission(PERMISSIONS.dashboard.view),
	})

	return toNavCounts(summary.data)
}
