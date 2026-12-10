import {
	isLongDescription,
	toDescriptionBlocks,
} from "@web/routes/_store/produk/_hooks/to-description-blocks"
import { useProductDetail } from "@web/routes/_store/produk/_hooks/use-product-detail"

export function useProductDescription() {
	const view = useProductDetail()
	const blocks = toDescriptionBlocks(view.detail.description)

	return { blocks, isLong: isLongDescription(blocks) }
}
