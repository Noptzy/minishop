import { queryOptions } from "@tanstack/react-query"
import { api, unwrap, unwrapPage } from "@web/libs/api"
import { QUERY_STALE_TIME_MS } from "@web/libs/constant"
import { m } from "@web/libs/paraglide"
import {
	DASHBOARD_LIMIT,
	type TDashboardRange,
} from "@web/routes/_authenticated/dashboard/_constants"
import type {
	TDashboard,
	TDashboardAuditLog,
	TDashboardOrder,
	TDashboardStockProduct,
} from "@web/routes/_authenticated/dashboard/_schema"

export const dashboardKeys = {
	all: ["dashboard"] as const,
	summary: (range: TDashboardRange) => [...dashboardKeys.all, "summary", range] as const,
	recentOrders: () => [...dashboardKeys.all, "recent-orders"] as const,
	lowStock: () => [...dashboardKeys.all, "low-stock"] as const,
	recentChanges: () => [...dashboardKeys.all, "recent-changes"] as const,
}

export function dashboardSummaryQueryOptions(range: TDashboardRange) {
	return queryOptions({
		queryKey: dashboardKeys.summary(range),
		queryFn: async () =>
			unwrap<TDashboard>(
				await api.GET("/v1/admin/dashboard", { params: { query: { range } } }),
				m.dashboard_load_failed(),
			),
		throwOnError: true,
		staleTime: QUERY_STALE_TIME_MS,
	})
}

export function dashboardRecentOrdersQueryOptions() {
	return queryOptions({
		queryKey: dashboardKeys.recentOrders(),
		queryFn: async () =>
			unwrapPage<TDashboardOrder>(
				await api.GET("/v1/admin/orders", {
					params: {
						query: {
							page: 1,
							pageSize: DASHBOARD_LIMIT.fetchPageSize,
							sort: "createdAt",
							order: "desc",
							range: "all",
						},
					},
				}),
				m.orders_load_failed(),
			),
		select: (page) => page.rows.slice(0, DASHBOARD_LIMIT.recentOrders),
		throwOnError: true,
		staleTime: QUERY_STALE_TIME_MS,
	})
}

export function dashboardLowStockQueryOptions() {
	return queryOptions({
		queryKey: dashboardKeys.lowStock(),
		queryFn: async () =>
			unwrapPage<TDashboardStockProduct>(
				await api.GET("/v1/admin/products", {
					params: {
						query: {
							page: 1,
							pageSize: DASHBOARD_LIMIT.fetchPageSize,
							sort: "stock",
							order: "asc",
							trashed: "without",
						},
					},
				}),
				m.products_load_failed(),
			),
		select: (page) => page.rows,
		throwOnError: true,
		staleTime: QUERY_STALE_TIME_MS,
	})
}

export function dashboardRecentChangesQueryOptions() {
	return queryOptions({
		queryKey: dashboardKeys.recentChanges(),
		queryFn: async () =>
			unwrapPage<TDashboardAuditLog>(
				await api.GET("/v1/admin/audit-logs", {
					params: {
						query: {
							page: 1,
							pageSize: DASHBOARD_LIMIT.fetchPageSize,
							order: "desc",
							range: "30d",
						},
					},
				}),
				m.audit_load_failed(),
			),
		select: (page) => ({
			rows: page.rows.slice(0, DASHBOARD_LIMIT.recentChanges),
			total: page.rows.length,
			hasMore: page.meta.hasNext,
		}),
		throwOnError: true,
		staleTime: QUERY_STALE_TIME_MS,
	})
}
