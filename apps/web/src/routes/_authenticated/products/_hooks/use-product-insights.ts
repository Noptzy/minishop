import { useSuspenseQuery } from "@tanstack/react-query"
import { useSelector } from "@tanstack/react-store"
import { m } from "@web/libs/paraglide"
import { productInsightsQueryOptions } from "@web/routes/_authenticated/products/_apis"
import { productDetailRoute } from "@web/routes/_authenticated/products/_hooks/product-detail-route"
import {
	toProductSalesChart,
	toProductStats,
} from "@web/routes/_authenticated/products/_hooks/to-product-insights"
import { useProductRange } from "@web/routes/_authenticated/products/_hooks/use-product-range"
import {
	productSalesHoverStore,
	setProductSalesHover,
} from "@web/routes/_authenticated/products/_stores"

function useInsights() {
	const { productId } = productDetailRoute.useParams()
	const range = useProductRange()
	const insights = useSuspenseQuery(productInsightsQueryOptions(productId, range.range))

	return { insights: insights.data, days: range.days }
}

export function useProductStats() {
	const { insights, days } = useInsights()

	return { stats: toProductStats(insights, days) }
}

export function useProductSalesChart() {
	const { insights, days } = useInsights()
	const chart = toProductSalesChart(insights, days)
	const hovered = useSelector(productSalesHoverStore, (state) => state.index)
	const activeIndex = hovered !== null && hovered < chart.days.length ? hovered : null

	return {
		view: chart.view,
		isEmpty: chart.isEmpty,
		activeIndex,
		headline: activeIndex === null ? chart.total : (chart.days[activeIndex] ?? chart.total),
		setActive: setProductSalesHover,
		chartLabel: m.product_chart_label(),
		currentLegend: m.dashboard_chart_legend_current(),
		previousLegend: m.dashboard_chart_legend_previous(),
		emptyDescription: m.product_chart_empty(),
	}
}
