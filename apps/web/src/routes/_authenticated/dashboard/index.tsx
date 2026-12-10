import { createFileRoute } from "@tanstack/react-router"
import { PERMISSIONS, requirePermission } from "@web/libs/auth"
import { loadQueryData } from "@web/libs/tanstack-query"
import {
	dashboardLowStockQueryOptions,
	dashboardRecentChangesQueryOptions,
	dashboardRecentOrdersQueryOptions,
	dashboardSummaryQueryOptions,
} from "@web/routes/_authenticated/dashboard/_apis"
import { DashboardPage } from "@web/routes/_authenticated/dashboard/_components"
import { dashboardSearchSchema } from "@web/routes/_authenticated/dashboard/_schema"

export const Route = createFileRoute("/_authenticated/dashboard/")({
	validateSearch: dashboardSearchSchema,
	beforeLoad: ({ context }) => requirePermission(context.session, PERMISSIONS.dashboard.view),
	loaderDeps: ({ search }) => search,
	loader: ({ context, deps }) =>
		Promise.all([
			loadQueryData(context.queryClient, dashboardSummaryQueryOptions(deps.range)),
			loadQueryData(context.queryClient, dashboardRecentOrdersQueryOptions()),
			loadQueryData(context.queryClient, dashboardLowStockQueryOptions()),
			loadQueryData(context.queryClient, dashboardRecentChangesQueryOptions()),
		]),
	component: DashboardPage,
})
