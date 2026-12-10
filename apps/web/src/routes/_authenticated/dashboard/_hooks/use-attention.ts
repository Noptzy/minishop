import { useSuspenseQuery } from "@tanstack/react-query"
import { useRouter } from "@tanstack/react-router"
import { m } from "@web/libs/paraglide"
import { dashboardLowStockQueryOptions } from "@web/routes/_authenticated/dashboard/_apis"
import { DASHBOARD_LIMIT } from "@web/routes/_authenticated/dashboard/_constants"
import { toAttention } from "@web/routes/_authenticated/dashboard/_hooks/to-attention"
import { useDashboardSummary } from "@web/routes/_authenticated/dashboard/_hooks/use-dashboard-summary"
import type { TDashboardStockProduct } from "@web/routes/_authenticated/dashboard/_schema"
import { openAdjustStock } from "@web/routes/_authenticated/products/_stores"

export function useAttention() {
	const router = useRouter()
	const summary = useDashboardSummary()
	const lowStock = useSuspenseQuery(dashboardLowStockQueryOptions())

	return {
		...toAttention(summary.dashboard, lowStock.data, DASHBOARD_LIMIT.attention),
		title: m.dashboard_attention_title(),
		caption: m.dashboard_attention_caption(),
		actionText: m.dashboard_attention_action(),
		emptyDescription: m.dashboard_attention_empty(),
		adjust: async (product: TDashboardStockProduct) => {
			await router.navigate({ to: "/products" })
			openAdjustStock(product)
		},
	}
}
