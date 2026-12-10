import { m } from "@web/libs/paraglide"
import { toInventory } from "@web/routes/_authenticated/dashboard/_hooks/to-inventory"
import { useDashboardSummary } from "@web/routes/_authenticated/dashboard/_hooks/use-dashboard-summary"

export function useInventory() {
	const summary = useDashboardSummary()

	return {
		...toInventory(summary.dashboard),
		title: m.dashboard_inventory_title(),
		suffix: m.dashboard_inventory_suffix(),
		chartLabel: m.dashboard_inventory_label(),
		emptyDescription: m.dashboard_inventory_empty(),
		emptyAction: m.dashboard_empty_add_product(),
	}
}
