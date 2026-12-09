import { m } from "@web/libs/paraglide"
import type { TOrder, TOrderItem } from "@web/routes/_authenticated/orders/_schema"
import { formatDateTime, formatNumber, formatRupiah, shortId } from "@web/utils"

export type TOrderItemRow = {
	id: string
	productName: string
	quantityLabel: string
	unitPriceLabel: string
	subtotalLabel: string
}

export type TOrderDetail = {
	code: string
	customerName: string
	customerPhone: string
	customerAddress: string
	createdLabel: string
	totalLabel: string
	itemSummary: string
	items: TOrderItemRow[]
}

function toItemRow(item: TOrderItem): TOrderItemRow {
	return {
		id: item.id,
		productName: item.productName,
		quantityLabel: m.order_quantity({ quantity: formatNumber(item.quantity) }),
		unitPriceLabel: formatRupiah(item.unitPrice),
		subtotalLabel: formatRupiah(item.subtotal),
	}
}

export function toOrderDetail(order: TOrder): TOrderDetail {
	const items = order.items ?? []

	return {
		code: shortId(order.id),
		customerName: order.customerName,
		customerPhone: order.customerPhone,
		customerAddress: order.customerAddress ?? "",
		createdLabel: formatDateTime(order.createdAt),
		totalLabel: formatRupiah(order.total),
		itemSummary: m.orders_item_count({ count: formatNumber(items.length) }),
		items: items.map(toItemRow),
	}
}
