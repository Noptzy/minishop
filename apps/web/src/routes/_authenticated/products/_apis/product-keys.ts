import type { TProductListSearch } from "@web/routes/_authenticated/products/_schema"

export const productKeys = {
	all: ["products"] as const,
	lists: () => [...productKeys.all, "list"] as const,
	list: (search: TProductListSearch) => [...productKeys.lists(), search] as const,
	categories: () => [...productKeys.all, "categories"] as const,
	create: () => [...productKeys.all, "create"] as const,
	update: (productId: string) => [...productKeys.all, "update", productId] as const,
	remove: (productId: string) => [...productKeys.all, "remove", productId] as const,
	restore: (productId: string) => [...productKeys.all, "restore", productId] as const,
	adjustStock: (productId: string) => [...productKeys.all, "adjust-stock", productId] as const,
}
