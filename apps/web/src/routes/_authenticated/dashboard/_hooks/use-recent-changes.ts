import { useSuspenseQuery } from "@tanstack/react-query"
import { m } from "@web/libs/paraglide"
import { dashboardRecentChangesQueryOptions } from "@web/routes/_authenticated/dashboard/_apis"
import { toRecentChanges } from "@web/routes/_authenticated/dashboard/_hooks/to-recent"

export function useRecentChanges() {
	const logs = useSuspenseQuery(dashboardRecentChangesQueryOptions())

	return { changes: toRecentChanges(logs.data), emptyTitle: m.dashboard_changes_empty() }
}
