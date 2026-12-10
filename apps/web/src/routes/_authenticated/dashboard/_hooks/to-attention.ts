import { m } from "@web/libs/paraglide"
import type {
	TDashboard,
	TDashboardStockProduct,
} from "@web/routes/_authenticated/dashboard/_schema"
import { formatNumber } from "@web/utils"

export type TAttentionItem = {
	id: string
	name: string
	imageUrl: string | null
	status: string
	note: string
	isOut: boolean
	actionLabel: string
	product: TDashboardStockProduct
}

export type TAttention = {
	items: TAttentionItem[]
	countLabel: string
	outLabel: string | null
	isEmpty: boolean
}

export function toAttention(
	dashboard: TDashboard,
	products: TDashboardStockProduct[],
	limit: number,
): TAttention {
	const { inventory } = dashboard
	const ranks = new Map(
		dashboard.topProducts.map((product, index) => [product.productId, index + 1]),
	)
	const items = products
		.filter((product) => product.stock <= inventory.lowStockThreshold)
		.sort(
			(a, b) =>
				a.stock - b.stock ||
				(ranks.get(a.id) ?? Infinity) - (ranks.get(b.id) ?? Infinity) ||
				b.soldCount - a.soldCount,
		)
		.slice(0, limit)
		.map((product) => {
			const rank = ranks.get(product.id)
			const isOut = product.stock <= 0
			return {
				id: product.id,
				name: product.name,
				imageUrl: product.imageUrls[0] ?? null,
				isOut,
				status: isOut
					? m.dashboard_attention_status_out()
					: m.dashboard_attention_status_low({ stock: formatNumber(product.stock) }),
				note:
					rank === undefined
						? m.dashboard_attention_sold({ count: formatNumber(product.soldCount) })
						: m.dashboard_attention_rank({ rank: formatNumber(rank) }),
				actionLabel: m.dashboard_attention_action_label({ name: product.name }),
				product,
			}
		})
	const total = Math.max(0, inventory.outOfStock + inventory.lowStock)

	return {
		items,
		countLabel: m.dashboard_attention_count({ count: formatNumber(total) }),
		outLabel:
			inventory.outOfStock > 0
				? m.dashboard_attention_out({ count: formatNumber(inventory.outOfStock) })
				: null,
		isEmpty: items.length === 0,
	}
}
