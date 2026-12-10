import { useRouter } from "@tanstack/react-router"
import { useCartCount } from "@web/libs/cart"
import { m } from "@web/libs/paraglide"
import { ALL_CATEGORIES, CATALOG_SORT } from "@web/libs/storefront"

export function useStoreHeader() {
	const router = useRouter()
	const cartCount = useCartCount()

	return {
		cartCount,
		cartLabel: m.store_cart_label({ count: cartCount }),
		signInLabel: m.store_sign_in(),
		search: (query: string) =>
			router.navigate({
				to: "/produk",
				search: { page: 1, q: query.trim(), category: ALL_CATEGORIES, sort: CATALOG_SORT.newest },
			}),
	}
}
