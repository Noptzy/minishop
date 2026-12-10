import { m } from "@web/libs/paraglide"
import {
	splitImageUrls,
	type TProductFormValues,
} from "@web/routes/_authenticated/products/_schema/product-form-schema"
import type { TCategory } from "@web/routes/_authenticated/products/_schema/product-types"
import { formatRupiah } from "@web/utils"

export type TProductChange = { id: string; label: string; before: string; after: string }

function categoryName(categories: TCategory[], categoryId: string): string {
	return categories.find((category) => category.id === categoryId)?.name ?? ""
}

function priceLabel(value: string): string {
	return value === "" ? "" : formatRupiah(Number(value))
}

function photoChange(initial: string, current: string): TProductChange[] {
	const before = splitImageUrls(initial)
	const after = splitImageUrls(current)
	if (before.join("\n") === after.join("\n")) return []

	return [
		{
			id: "imageUrls",
			label: m.product_field_images(),
			before: m.product_image_count({ count: before.length }),
			after:
				before.length === after.length
					? m.product_photos_reordered({ count: after.length })
					: m.product_image_count({ count: after.length }),
		},
	]
}

export function diffProductValues(
	initial: TProductFormValues,
	current: TProductFormValues,
	categories: TCategory[],
): TProductChange[] {
	const candidates: TProductChange[] = [
		{
			id: "name",
			label: m.product_field_name(),
			before: initial.name.trim(),
			after: current.name.trim(),
		},
		{
			id: "description",
			label: m.product_field_description(),
			before: initial.description.trim(),
			after: current.description.trim(),
		},
		{
			id: "price",
			label: m.product_field_price(),
			before: priceLabel(initial.price),
			after: priceLabel(current.price),
		},
		{
			id: "categoryId",
			label: m.product_field_category(),
			before: categoryName(categories, initial.categoryId),
			after: categoryName(categories, current.categoryId),
		},
	]

	return [
		...candidates.filter((change) => change.before !== change.after),
		...photoChange(initial.imageUrls, current.imageUrls),
	]
}
