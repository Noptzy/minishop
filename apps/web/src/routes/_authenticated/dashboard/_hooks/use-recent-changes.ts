import { useSuspenseQuery } from "@tanstack/react-query"
import { m } from "@web/libs/paraglide"
import { dashboardRecentChangesQueryOptions } from "@web/routes/_authenticated/dashboard/_apis"
import { toRecentChanges } from "@web/routes/_authenticated/dashboard/_hooks/to-recent"
import { formatNumber } from "@web/utils"

export function useRecentChanges() {
	const logs = useSuspenseQuery(dashboardRecentChangesQueryOptions())
	const count = formatNumber(logs.data.total)

	return {
		changes: toRecentChanges(logs.data.rows, new Date()),
		title: m.dashboard_changes_title(),
		headline: logs.data.hasMore
			? m.dashboard_changes_count_more({ count })
			: m.dashboard_changes_count({ count }),
		caption: m.dashboard_changes_caption(),
		allLabel: m.dashboard_changes_all(),
		emptyDescription: m.dashboard_changes_empty(),
	}
}
