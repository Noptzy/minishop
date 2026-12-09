import { useRouter } from "@tanstack/react-router"
import { useAuth } from "@web/libs/auth"
import { useCartCount } from "@web/libs/cart"
import { m } from "@web/libs/paraglide"
import { ALL_CATEGORIES, CATALOG_SORT } from "@web/libs/storefront"

export function useStoreHeader() {
	const router = useRouter()
	const auth = useAuth()
	const cartCount = useCartCount()
	const isSignedIn = auth.session !== null

	return {
		cartCount,
		cartLabel: m.store_cart_label({ count: cartCount }),
		adminHref: isSignedIn ? "/dashboard" : "/auth/login",
		adminLabel: isSignedIn ? m.store_admin_dashboard() : m.store_admin_login(),
		search: (query: string) =>
			router.navigate({
				to: "/produk",
				search: { page: 1, q: query.trim(), category: ALL_CATEGORIES, sort: CATALOG_SORT.newest },
			}),
	}
}
