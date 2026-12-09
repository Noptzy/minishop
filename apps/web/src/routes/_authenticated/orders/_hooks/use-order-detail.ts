import { useSuspenseQuery } from "@tanstack/react-query"
import { getRouteApi, useRouter } from "@tanstack/react-router"
import { orderDetailQueryOptions } from "@web/routes/_authenticated/orders/_apis"
import { toOrderDetail } from "@web/routes/_authenticated/orders/_hooks/to-order-detail"
import { DEFAULT_ORDER_LIST_SEARCH } from "@web/routes/_authenticated/orders/_schema"

const detailRoute = getRouteApi("/_authenticated/orders/$orderId")

export function useOrderDetail() {
	const { orderId } = detailRoute.useParams()
	const router = useRouter()
	const order = useSuspenseQuery({ ...orderDetailQueryOptions(orderId), select: toOrderDetail })

	return {
		order: order.data,
		backToList: () => router.navigate({ to: "/orders", search: DEFAULT_ORDER_LIST_SEARCH }),
	}
}
