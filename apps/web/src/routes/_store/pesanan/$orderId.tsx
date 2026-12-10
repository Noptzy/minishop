import { createFileRoute } from "@tanstack/react-router"
import { storeOrderQueryOptions } from "@web/libs/storefront"
import { loadQueryData } from "@web/libs/tanstack-query"
import { OrderConfirmationPage, OrderErrorPage } from "@web/routes/_store/pesanan/_components"

export const Route = createFileRoute("/_store/pesanan/$orderId")({
	loader: ({ context, params }) =>
		loadQueryData(context.queryClient, storeOrderQueryOptions(params.orderId)),
	component: OrderConfirmationPage,
	errorComponent: OrderErrorPage,
})
