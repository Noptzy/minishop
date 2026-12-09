import {
	FLOW_SIZE,
	layoutFlow,
	type TFlowLayout,
	type TFlowLinkInput,
} from "@web/components/ui/charts"
import { m } from "@web/libs/paraglide"
import type { TDashboard } from "@web/routes/_authenticated/dashboard/_schema"
import { formatRupiah } from "@web/utils"

export const OTHER_PRODUCTS_ID = "other-products"
const LABEL_LIMIT = 22

export type TRevenueFlow = {
	layout: TFlowLayout
	isEmpty: boolean
	linkTitle: (sourceId: string, targetId: string, value: number) => string
	nodeTitle: (label: string, value: number) => string
}

export function truncateLabel(text: string): string {
	return text.length <= LABEL_LIMIT ? text : `${text.slice(0, LABEL_LIMIT - 1)}…`
}

export function toRevenueFlow(dashboard: TDashboard): TRevenueFlow {
	const categories = dashboard.categories.filter((category) =>
		dashboard.topProducts.some((product) => product.categoryId === category.categoryId),
	)
	const links: TFlowLinkInput[] = categories.flatMap((category) => {
		const own = dashboard.topProducts.filter(
			(product) => product.categoryId === category.categoryId,
		)
		const ownTotal = own.reduce((sum, product) => sum + product.revenue, 0)
		return [
			...own.map((product) => ({
				sourceId: category.categoryId,
				targetId: product.productId,
				value: product.revenue,
			})),
			{
				sourceId: category.categoryId,
				targetId: OTHER_PRODUCTS_ID,
				value: Math.max(0, category.revenue - ownTotal),
			},
		]
	})
	const names = new Map<string, string>([
		...categories.map((category): [string, string] => [category.categoryId, category.name]),
		...dashboard.topProducts.map((product): [string, string] => [product.productId, product.name]),
		[OTHER_PRODUCTS_ID, m.dashboard_flow_other()],
	])
	const layout = layoutFlow(
		{
			sources: categories.map((category) => ({
				id: category.categoryId,
				label: truncateLabel(category.name),
			})),
			targets: [
				...dashboard.topProducts.map((product) => ({
					id: product.productId,
					label: truncateLabel(product.name),
				})),
				{ id: OTHER_PRODUCTS_ID, label: m.dashboard_flow_other() },
			],
			links,
		},
		FLOW_SIZE,
	)

	return {
		layout,
		isEmpty: layout.links.length === 0,
		linkTitle: (sourceId, targetId, value) =>
			m.dashboard_flow_link({
				from: names.get(sourceId) ?? sourceId,
				to: names.get(targetId) ?? targetId,
				revenue: formatRupiah(value),
			}),
		nodeTitle: (label, value) => m.dashboard_flow_node({ label, revenue: formatRupiah(value) }),
	}
}
