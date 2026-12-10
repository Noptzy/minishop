import { firstSelectedKey } from "@web/components/ui/data-table/selection-keys"
import { m } from "@web/libs/paraglide"
import {
	DASHBOARD_RANGE,
	DASHBOARD_RANGE_DAYS,
} from "@web/routes/_authenticated/dashboard/_constants"
import { toRange } from "@web/routes/_authenticated/dashboard/_hooks/use-dashboard-range"
import { productDetailRoute } from "@web/routes/_authenticated/products/_hooks/product-detail-route"
import type { Key } from "react-aria-components"

export function useProductRange() {
	const search = productDetailRoute.useSearch()
	const navigate = productDetailRoute.useNavigate()

	return {
		range: search.range,
		days: DASHBOARD_RANGE_DAYS[search.range],
		label: m.product_range_label(),
		options: [
			{ id: DASHBOARD_RANGE.week, label: m.dashboard_range_week() },
			{ id: DASHBOARD_RANGE.month, label: m.dashboard_range_month() },
			{ id: DASHBOARD_RANGE.quarter, label: m.dashboard_range_quarter() },
		],
		selectKeys: (keys: Iterable<Key>) =>
			navigate({
				search: (previous) => ({
					...previous,
					range: toRange(firstSelectedKey(keys, search.range)),
				}),
				replace: true,
				resetScroll: false,
			}),
	}
}
