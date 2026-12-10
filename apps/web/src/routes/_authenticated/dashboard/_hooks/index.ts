export type { TCategoryRow } from "@web/routes/_authenticated/dashboard/_hooks/to-category-share"
export type {
	TInventory,
	TInventoryLegend,
	TLowStockItem,
} from "@web/routes/_authenticated/dashboard/_hooks/to-inventory"
export type {
	TRecentChange,
	TRecentOrder,
} from "@web/routes/_authenticated/dashboard/_hooks/to-recent"
export type { TStatView } from "@web/routes/_authenticated/dashboard/_hooks/to-stats"
export { useCategoryShare } from "@web/routes/_authenticated/dashboard/_hooks/use-category-share"
export { useDashboardRange } from "@web/routes/_authenticated/dashboard/_hooks/use-dashboard-range"
export { useInventory } from "@web/routes/_authenticated/dashboard/_hooks/use-inventory"
export { useRecentChanges } from "@web/routes/_authenticated/dashboard/_hooks/use-recent-changes"
export { useRecentOrders } from "@web/routes/_authenticated/dashboard/_hooks/use-recent-orders"
export { useRevenueChart } from "@web/routes/_authenticated/dashboard/_hooks/use-revenue-chart"
export { useStatCards } from "@web/routes/_authenticated/dashboard/_hooks/use-stat-cards"
export { useTopProducts } from "@web/routes/_authenticated/dashboard/_hooks/use-top-products"
