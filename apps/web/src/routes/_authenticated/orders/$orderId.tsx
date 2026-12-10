import { createFileRoute } from "@tanstack/react-router"
import { PERMISSIONS, requirePermission } from "@web/libs/auth"
import { loadQueryData } from "@web/libs/tanstack-query"
import { orderDetailQueryOptions } from "@web/routes/_authenticated/orders/_apis"
import { OrderDetailPage } from "@web/routes/_authenticated/orders/_components"

export const Route = createFileRoute("/_authenticated/orders/$orderId")({
	beforeLoad: ({ context }) => requirePermission(context.session, PERMISSIONS.orders.view),
	loader: ({ context, params }) =>
		loadQueryData(context.queryClient, orderDetailQueryOptions(params.orderId)),
	component: OrderDetailPage,
})
