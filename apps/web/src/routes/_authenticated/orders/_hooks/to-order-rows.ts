import { m } from "@web/libs/paraglide"
import type { TOrder } from "@web/routes/_authenticated/orders/_schema"
import { formatDateTime, formatNumber, formatRupiah, shortId } from "@web/utils"

export type TOrderRow = {
	id: string
	code: string
	customerName: string
	customerPhone: string
	itemCountLabel: string
	totalLabel: string
	createdLabel: string
}

export function toOrderRow(order: TOrder): TOrderRow {
	return {
		id: order.id,
		code: shortId(order.id),
		customerName: order.customerName,
		customerPhone: order.customerPhone,
		itemCountLabel: m.orders_item_count({ count: formatNumber(order.itemCount ?? 0) }),
		totalLabel: formatRupiah(order.total),
		createdLabel: formatDateTime(order.createdAt),
	}
}
