import {
	FLOW_SIZE,
	layoutFlow,
	NEUTRAL_TONE,
	type TFlowLinkInput,
	type TFlowView,
} from "@web/components/ui/charts"
import { m } from "@web/libs/paraglide"
import { toCategoryTones } from "@web/routes/_authenticated/dashboard/_hooks/to-category-tones"
import type { TDashboard } from "@web/routes/_authenticated/dashboard/_schema"
import { formatCompactRupiah, formatNumber, formatRupiah } from "@web/utils"

export const OTHER_PRODUCTS_ID = "other-products"
const LABEL_LIMIT = 22
const PERCENT = 100

export type TRevenueFlow = {
	view: TFlowView
	headline: string
	suffix: string
	isEmpty: boolean
}

export function truncateLabel(text: string): string {
	return text.length <= LABEL_LIMIT ? text : `${text.slice(0, LABEL_LIMIT - 1)}…`
}

function percentLabel(value: number, total: number): string {
	return `${total > 0 ? Math.round((value / total) * PERCENT) : 0}%`
}

export function toRevenueFlow(dashboard: TDashboard): TRevenueFlow {
	const tones = toCategoryTones(dashboard)
	const categories = dashboard.categories.filter((category) => category.revenue > 0)
	const ownProducts = (categoryId: string) =>
		dashboard.topProducts
			.filter((product) => product.categoryId === categoryId)
			.sort((a, b) => b.revenue - a.revenue)
	const links: TFlowLinkInput[] = categories.flatMap((category) => {
		const own = ownProducts(category.categoryId)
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
	const products = new Map(dashboard.topProducts.map((product) => [product.productId, product]))
	const nameOf = (id: string) =>
		id === OTHER_PRODUCTS_ID
			? m.dashboard_flow_other()
			: (products.get(id)?.name ?? (tones.nameOf(id) || id))
	const layout = layoutFlow(
		{
			sources: categories.map((category) => ({ id: category.categoryId, label: category.name })),
			targets: [
				...categories.flatMap((category) =>
					ownProducts(category.categoryId).map((product) => ({
						id: product.productId,
						label: product.name,
					})),
				),
				{ id: OTHER_PRODUCTS_ID, label: m.dashboard_flow_other() },
			],
			links,
		},
		FLOW_SIZE,
	)
	const total = layout.links.reduce((sum, link) => sum + link.value, 0)
	const topTotal = dashboard.topProducts.reduce((sum, product) => sum + product.revenue, 0)
	const targetTone = (id: string) => {
		const product = products.get(id)
		return product === undefined ? NEUTRAL_TONE : tones.toneOf(product.categoryId)
	}

	return {
		isEmpty: layout.links.length === 0,
		headline: formatCompactRupiah(topTotal),
		suffix: m.dashboard_flow_headline_suffix({ count: formatNumber(dashboard.topProducts.length) }),
		view: {
			sources: layout.sources.map((node) => ({
				id: node.id,
				label: truncateLabel(node.label),
				caption: formatCompactRupiah(node.value),
				top: node.y,
				height: node.height,
				tone: tones.toneOf(node.id),
				tip: { title: node.label, value: formatRupiah(node.value) },
			})),
			targets: layout.targets.map((node) => ({
				id: node.id,
				label: node.label,
				caption: m.dashboard_flow_share({
					amount: formatCompactRupiah(node.value),
					percent: percentLabel(node.value, total),
				}),
				top: node.y,
				height: node.height,
				tone: targetTone(node.id),
				tip: { title: node.label, value: formatRupiah(node.value) },
			})),
			links: layout.links.map((link) => ({
				id: `${link.sourceId}-${link.targetId}`,
				path: link.path,
				tone: tones.toneOf(link.sourceId),
				tip: {
					title: m.dashboard_flow_link({ from: nameOf(link.sourceId), to: nameOf(link.targetId) }),
					value: `${formatRupiah(link.value)} (${percentLabel(link.value, total)})`,
				},
			})),
			groups: layout.sources.map((node) => ({
				id: node.id,
				label: node.label,
				amountLabel: formatCompactRupiah(node.value),
				tone: tones.toneOf(node.id),
				items: layout.links
					.filter((link) => link.sourceId === node.id)
					.map((link) => ({
						id: link.targetId,
						label: nameOf(link.targetId),
						amountLabel: formatCompactRupiah(link.value),
						widthPercent: node.value > 0 ? (link.value / node.value) * PERCENT : 0,
					})),
			})),
		},
	}
}
