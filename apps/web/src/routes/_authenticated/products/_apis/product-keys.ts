import type { TDashboardRange } from "@web/routes/_authenticated/dashboard/_constants"
import type {
	TProductListSearch,
	TProductReviewFilter,
} from "@web/routes/_authenticated/products/_schema"

export const productKeys = {
	all: ["products"] as const,
	lists: () => [...productKeys.all, "list"] as const,
	list: (search: TProductListSearch) => [...productKeys.lists(), search] as const,
	categories: () => [...productKeys.all, "categories"] as const,
	detail: (productId: string) => [...productKeys.all, "detail", productId] as const,
	insights: (productId: string, range: TDashboardRange) =>
		[...productKeys.detail(productId), "insights", range] as const,
	reviews: (productId: string, filter: TProductReviewFilter) =>
		[...productKeys.detail(productId), "reviews", filter] as const,
	orders: (productId: string) => [...productKeys.detail(productId), "orders"] as const,
	history: (productId: string) => [...productKeys.detail(productId), "history"] as const,
	create: () => [...productKeys.all, "create"] as const,
	update: (productId: string) => [...productKeys.all, "update", productId] as const,
	remove: (productId: string) => [...productKeys.all, "remove", productId] as const,
	restore: (productId: string) => [...productKeys.all, "restore", productId] as const,
	adjustStock: (productId: string) => [...productKeys.all, "adjust-stock", productId] as const,
}
