import { createFileRoute } from "@tanstack/react-router"
import { PERMISSIONS, requirePermission } from "@web/libs/auth"
import { loadQueryData } from "@web/libs/tanstack-query"
import { orderListQueryOptions } from "@web/routes/_authenticated/orders/_apis"
import { OrdersPage } from "@web/routes/_authenticated/orders/_components"
import { orderListSearchSchema } from "@web/routes/_authenticated/orders/_schema"

export const Route = createFileRoute("/_authenticated/orders/")({
	validateSearch: orderListSearchSchema,
	beforeLoad: ({ context }) => requirePermission(context.session, PERMISSIONS.orders.list),
	loaderDeps: ({ search }) => search,
	loader: ({ context, deps }) => loadQueryData(context.queryClient, orderListQueryOptions(deps)),
	component: OrdersPage,
})
