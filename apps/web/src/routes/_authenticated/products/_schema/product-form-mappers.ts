import {
	splitImageUrls,
	type TProductFormValues,
} from "@web/routes/_authenticated/products/_schema/product-form-schema"
import type {
	TCreateProductPayload,
	TProduct,
	TUpdateProductPayload,
} from "@web/routes/_authenticated/products/_schema/product-types"

export function productToFormValues(product: TProduct): TProductFormValues {
	return {
		name: product.name,
		description: product.description,
		price: String(product.price),
		categoryId: product.category?.id ?? "",
		stock: String(product.stock),
		imageUrls: product.imageUrls.join("\n"),
	}
}

export function toCreatePayload(values: TProductFormValues): TCreateProductPayload {
	return {
		name: values.name.trim(),
		description: values.description.trim(),
		price: Number(values.price),
		categoryId: values.categoryId,
		stock: Number(values.stock),
		imageUrls: splitImageUrls(values.imageUrls),
	}
}

export function toUpdatePayload(
	values: TProductFormValues,
	version: number,
): TUpdateProductPayload {
	return {
		name: values.name.trim(),
		description: values.description.trim(),
		price: Number(values.price),
		categoryId: values.categoryId,
		imageUrls: splitImageUrls(values.imageUrls),
		version,
	}
}
