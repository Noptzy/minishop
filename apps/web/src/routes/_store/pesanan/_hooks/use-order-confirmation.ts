import { useSuspenseQuery } from "@tanstack/react-query"
import { getRouteApi } from "@tanstack/react-router"
import { m } from "@web/libs/paraglide"
import { storeOrderQueryOptions, type TStoreOrder } from "@web/libs/storefront"
import { TOAST_TONE, useToast } from "@web/libs/toast"
import { formatDateTime, formatNumber, formatRupiah, shortId } from "@web/utils"

const orderRoute = getRouteApi("/_store/pesanan/$orderId")

function toConfirmation(order: TStoreOrder) {
	return {
		code: shortId(order.id),
		customerName: order.customerName,
		customerPhone: order.customerPhone,
		customerAddress: order.customerAddress ?? "",
		createdLabel: formatDateTime(order.createdAt),
		totalLabel: formatRupiah(order.total),
		items: (order.items ?? []).map((item) => ({
			id: item.id,
			name: item.productName,
			quantityLabel: m.order_quantity({ quantity: formatNumber(item.quantity) }),
			unitPriceLabel: formatRupiah(item.unitPrice),
			subtotalLabel: formatRupiah(item.subtotal),
		})),
	}
}

export function useOrderConfirmation() {
	const { orderId } = orderRoute.useParams()
	const order = useSuspenseQuery({ ...storeOrderQueryOptions(orderId), select: toConfirmation })
	const toast = useToast()

	return {
		order: order.data,
		copyCode: async () => {
			await navigator.clipboard.writeText(order.data.code)
			toast.show({ title: m.store_order_copied(), tone: TOAST_TONE.success })
		},
	}
}
