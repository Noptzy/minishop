import { useRouter } from "@tanstack/react-router"
import { MIN_TERM_LENGTH } from "@web/components/store/search-store"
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
		search: (query: string) => {
			const term = query.trim()
			if (term.length < MIN_TERM_LENGTH) return
			return router.navigate({
				to: "/produk",
				search: { page: 1, q: term, category: ALL_CATEGORIES, sort: CATALOG_SORT.newest },
			})
		},
	}
}
