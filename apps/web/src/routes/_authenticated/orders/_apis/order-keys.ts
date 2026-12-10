import type { TOrderListSearch } from "@web/routes/_authenticated/orders/_schema"

export const orderKeys = {
	all: ["orders"] as const,
	lists: () => [...orderKeys.all, "list"] as const,
	list: (search: TOrderListSearch) => [...orderKeys.lists(), search] as const,
	details: () => [...orderKeys.all, "detail"] as const,
	detail: (orderId: string) => [...orderKeys.details(), orderId] as const,
}
