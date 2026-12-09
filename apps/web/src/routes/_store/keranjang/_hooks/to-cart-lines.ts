import type { TCartItem } from "@web/libs/cart"
import { m } from "@web/libs/paraglide"
import type { TStoreProduct } from "@web/libs/storefront"
import { ITEM_ISSUE, type TItemIssues } from "@web/routes/_store/keranjang/_schema"
import { formatRupiah } from "@web/utils"

export const LINE_STATUS = { ready: "ready", loading: "loading", missing: "missing" } as const
export type TLineStatus = (typeof LINE_STATUS)[keyof typeof LINE_STATUS]

export type TCartLine = {
	productId: string
	status: TLineStatus
	name: string
	imageUrl: string | undefined
	unitPriceLabel: string
	subtotal: number
	subtotalLabel: string
	quantity: number
	stock: number
	issue: string | null
}

type TLineSource = { item: TCartItem; product: TStoreProduct | undefined; isPending: boolean }

function issueFor(source: TLineSource, issues: TItemIssues): string | null {
	const { product, item } = source
	if (issues[item.productId] === ITEM_ISSUE.unavailable) return m.store_cart_issue_unavailable()
	if (product !== undefined && item.quantity > product.stock) {
		return product.stock === 0
			? m.store_cart_issue_out()
			: m.store_cart_issue_stock({ stock: product.stock })
	}
	if (issues[item.productId] === ITEM_ISSUE.insufficientStock)
		return m.store_cart_issue_stock_generic()
	return null
}

export function toCartLine(source: TLineSource, issues: TItemIssues): TCartLine {
	const { product, item } = source

	if (product === undefined) {
		return {
			productId: item.productId,
			status: source.isPending ? LINE_STATUS.loading : LINE_STATUS.missing,
			name: "",
			imageUrl: undefined,
			unitPriceLabel: "",
			subtotal: 0,
			subtotalLabel: "",
			quantity: item.quantity,
			stock: 0,
			issue: source.isPending ? null : m.store_cart_issue_unavailable(),
		}
	}

	return {
		productId: item.productId,
		status: LINE_STATUS.ready,
		name: product.name,
		imageUrl: product.imageUrls[0],
		unitPriceLabel: formatRupiah(product.price),
		subtotal: product.price * item.quantity,
		subtotalLabel: formatRupiah(product.price * item.quantity),
		quantity: item.quantity,
		stock: product.stock,
		issue: issueFor(source, issues),
	}
}

export type TCartTotals = {
	subtotalLabel: string
	itemCount: number
	canCheckout: boolean
	hasIssues: boolean
}

export function toCartTotals(lines: TCartLine[]): TCartTotals {
	const ready = lines.filter((line) => line.status === LINE_STATUS.ready)
	const subtotal = ready.reduce((sum, line) => sum + line.subtotal, 0)
	const hasIssues = lines.some((line) => line.issue !== null)
	const isLoading = lines.some((line) => line.status === LINE_STATUS.loading)

	return {
		subtotalLabel: formatRupiah(subtotal),
		itemCount: ready.reduce((sum, line) => sum + line.quantity, 0),
		canCheckout: lines.length > 0 && !hasIssues && !isLoading,
		hasIssues,
	}
}
