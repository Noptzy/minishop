import { useSuspenseQuery } from "@tanstack/react-query"
import { getRouteApi } from "@tanstack/react-router"
import { m } from "@web/libs/paraglide"
import { storeOrderQueryOptions, type TStoreOrder, toOrderNumber } from "@web/libs/storefront"
import { TOAST_TONE, useToast } from "@web/libs/toast"
import { formatDateTime, formatNumber, formatRupiah } from "@web/utils"

const orderRoute = getRouteApi("/_store/pesanan/$orderId")

function toConfirmation(order: TStoreOrder) {
	return {
		number: toOrderNumber(order.id),
		customerName: order.customerName,
		customerPhone: order.customerPhone,
		customerAddress: order.customerAddress ?? "",
		createdLabel: formatDateTime(order.createdAt),
		totalLabel: formatRupiah(order.total),
		nextSteps: [
			{
				id: "wait",
				title: m.store_order_next_wait_title(),
				text: m.store_order_next_wait_text({ phone: order.customerPhone }),
			},
			{
				id: "pay",
				title: m.store_order_next_pay_title(),
				text: m.store_order_next_pay_text(),
			},
			{
				id: "check",
				title: m.store_order_next_check_title(),
				text: m.store_order_next_check_text(),
			},
		],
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

	const copy = async (text: string, successTitle: string) => {
		try {
			await navigator.clipboard.writeText(text)
			toast.show({ title: successTitle, tone: TOAST_TONE.success })
		} catch {
			toast.show({ title: m.store_order_copy_failed(), tone: TOAST_TONE.error })
		}
	}

	return {
		order: order.data,
		copyNumber: () => copy(order.data.number, m.store_order_copied()),
		copyLink: () => copy(window.location.href, m.store_order_link_copied()),
	}
}
