import type { TBarListRow } from "@web/components/ui/charts"
import { m } from "@web/libs/paraglide"
import type { TDashboard } from "@web/routes/_authenticated/dashboard/_schema"
import { formatNumber, formatRupiah } from "@web/utils"

export function toTopProducts(dashboard: TDashboard): TBarListRow[] {
	return dashboard.topProducts.map((product) => ({
		id: product.productId,
		label: product.name,
		value: product.revenue,
		valueLabel: formatRupiah(product.revenue),
		caption: m.dashboard_top_sold({ quantity: formatNumber(product.quantity) }),
	}))
}
