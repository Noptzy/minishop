import { useSuspenseQuery } from "@tanstack/react-query"
import { PERMISSIONS, useAuth } from "@web/libs/auth"
import { m } from "@web/libs/paraglide"
import { adminProductQueryOptions } from "@web/routes/_authenticated/products/_apis"
import { PRODUCT_TAB, type TProductTab } from "@web/routes/_authenticated/products/_constants"
import { productDetailRoute } from "@web/routes/_authenticated/products/_hooks/product-detail-route"
import { formatNumber } from "@web/utils"
import type { Key } from "react-aria-components"

export type TProductTabView = { id: TProductTab; label: string; count?: string }

export function toProductTab(key: Key): TProductTab {
	return Object.values(PRODUCT_TAB).find((tab) => tab === key) ?? PRODUCT_TAB.summary
}

export function useProductTabs() {
	const { productId } = productDetailRoute.useParams()
	const search = productDetailRoute.useSearch()
	const navigate = productDetailRoute.useNavigate()
	const auth = useAuth()
	const product = useSuspenseQuery(adminProductQueryOptions(productId))
	const tabs: TProductTabView[] = [
		{ id: PRODUCT_TAB.summary, label: m.product_tab_summary() },
		{
			id: PRODUCT_TAB.reviews,
			label: m.product_tab_reviews(),
			count: formatNumber(product.data.ratingCount),
		},
		...(auth.hasPermission(PERMISSIONS.orders.list)
			? [{ id: PRODUCT_TAB.orders, label: m.product_tab_orders() }]
			: []),
		...(auth.hasPermission(PERMISSIONS.audit.list)
			? [{ id: PRODUCT_TAB.history, label: m.product_tab_history() }]
			: []),
	]
	const selected = tabs.some((tab) => tab.id === search.tab) ? search.tab : PRODUCT_TAB.summary

	return {
		tabs,
		selected,
		label: m.product_tabs_label(),
		select: (key: Key) =>
			navigate({
				search: (previous) => ({ ...previous, tab: toProductTab(key) }),
				replace: true,
				resetScroll: false,
			}),
	}
}
