import { useSuspenseQuery } from "@tanstack/react-query"
import { getRouteApi, useRouter } from "@tanstack/react-router"
import { useSelector } from "@tanstack/react-store"
import { useAddToCart } from "@web/components/store"
import { CART_LIMITS } from "@web/libs/cart"
import { pushRecent, STOCK_STATE, storeProductQueryOptions } from "@web/libs/storefront"
import { toProductDetail } from "@web/routes/_store/produk/_hooks/to-product-detail"
import {
	detailStore,
	selectDetailQuantity,
	setDetailQuantity,
} from "@web/routes/_store/produk/_stores"
import { useEffect } from "react"

const detailRoute = getRouteApi("/_store/produk/$productId")

export function useProductDetail() {
	const { productId } = detailRoute.useParams()
	const router = useRouter()
	const cart = useAddToCart()
	const product = useSuspenseQuery({
		...storeProductQueryOptions(productId),
		select: toProductDetail,
	})
	const quantity = useSelector(detailStore, (state) => selectDetailQuantity(state, productId))
	const detail = product.data

	useEffect(() => {
		pushRecent({
			id: detail.id,
			name: detail.name,
			priceLabel: detail.priceLabel,
			imageUrl: detail.images[0],
		})
	}, [detail.id, detail.name, detail.priceLabel, detail.images])
	const maxQuantity = Math.min(detail.stock, CART_LIMITS.maxQuantity)
	const addable = { id: detail.id, name: detail.name, stock: detail.stock }

	return {
		detail,
		quantity: Math.min(quantity, Math.max(1, maxQuantity)),
		maxQuantity,
		isOut: detail.stockState === STOCK_STATE.out,
		changeQuantity: (next: number) => setDetailQuantity(productId, next),
		addToCart: () => cart.add(addable, quantity),
		buyNow: () => {
			cart.add(addable, quantity)
			void router.navigate({ to: "/keranjang" })
		},
	}
}
