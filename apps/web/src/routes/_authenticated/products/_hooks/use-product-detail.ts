import { useSuspenseQuery } from "@tanstack/react-query"
import { m } from "@web/libs/paraglide"
import { adminProductQueryOptions } from "@web/routes/_authenticated/products/_apis"
import { productDetailRoute } from "@web/routes/_authenticated/products/_hooks/product-detail-route"
import { toProductHeader } from "@web/routes/_authenticated/products/_hooks/to-product-header"
import {
	openAdjustStock,
	openDeleteProduct,
	openEditProduct,
	openRestoreProduct,
} from "@web/routes/_authenticated/products/_stores"
import { toDescriptionBlocks } from "@web/routes/_store/produk/_hooks/to-description-blocks"

export function useProductDetail() {
	const { productId } = productDetailRoute.useParams()
	const query = useSuspenseQuery(adminProductQueryOptions(productId))
	const product = query.data
	const header = toProductHeader(product)

	return {
		header,
		descriptionBlocks: toDescriptionBlocks(product.description),
		backLabel: m.product_back_to_list(),
		storeLabel: m.product_view_in_store(),
		editLabel: m.product_edit_short(),
		adjustLabel: m.product_adjust_short(),
		removeLabel: m.product_remove_short(),
		restoreLabel: m.product_action_restore(),
		aboutLabel: m.product_about_title(),
		photosLabel: m.product_photos_label({ name: product.name }),
		edit: () => openEditProduct(product),
		adjust: () => openAdjustStock(product),
		remove: () => openDeleteProduct(product),
		restore: () => openRestoreProduct(product),
	}
}
