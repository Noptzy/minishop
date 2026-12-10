import { m } from "@web/libs/paraglide"
import { toCategoryShare } from "@web/routes/_authenticated/dashboard/_hooks/to-category-share"
import { useDashboardSummary } from "@web/routes/_authenticated/dashboard/_hooks/use-dashboard-summary"

export function useCategoryShare() {
	const summary = useDashboardSummary()

	return {
		...toCategoryShare(summary.dashboard),
		title: m.dashboard_category_title(),
		topSuffix: m.dashboard_category_top(),
		caption: m.dashboard_category_caption(),
		chartLabel: m.dashboard_category_label(),
		centerCaption: m.dashboard_category_center(),
		emptyDescription: m.dashboard_category_empty(),
	}
}
