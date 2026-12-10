import { m } from "@web/libs/paraglide"
import { PRODUCT_LIMIT } from "@web/routes/_authenticated/products/_constants"
import type { TProduct } from "@web/routes/_authenticated/products/_schema"
import { formatDateTime, formatNumber, formatRupiah } from "@web/utils"

export type TProductRow = {
	id: string
	name: string
	categoryName: string
	priceLabel: string
	stockLabel: string
	isLowStock: boolean
	isOutOfStock: boolean
	isDeleted: boolean
	imageUrl: string | undefined
	imageCountLabel: string
	updatedLabel: string
	product: TProduct
}

export function toProductRow(product: TProduct): TProductRow {
	const [imageUrl] = product.imageUrls

	return {
		id: product.id,
		name: product.name,
		categoryName: product.category?.name ?? "",
		priceLabel: formatRupiah(product.price),
		stockLabel: m.product_stock_value({ stock: formatNumber(product.stock) }),
		isLowStock: product.stock > 0 && product.stock <= PRODUCT_LIMIT.lowStock,
		isOutOfStock: product.stock === 0,
		isDeleted: Boolean(product.deletedAt),
		imageUrl,
		imageCountLabel: m.product_image_count({ count: product.imageUrls.length }),
		updatedLabel: formatDateTime(product.updatedAt),
		product,
	}
}
