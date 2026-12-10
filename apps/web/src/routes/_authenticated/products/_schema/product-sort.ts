import { SORT_ORDER, type TSortOrder } from "@web/libs/constant"
import {
	NUMERIC_SORT_FIELDS,
	PRODUCT_SORT_FIELD,
	PRODUCT_TRASHED,
	type TProductSortField,
	type TProductTrashed,
} from "@web/routes/_authenticated/products/_constants"

const SORT_SEPARATOR = ":"

export function toSortOptionId(field: TProductSortField, order: TSortOrder): string {
	return `${field}${SORT_SEPARATOR}${order}`
}

export function parseSortOptionId(optionId: string): {
	sort: TProductSortField
	order: TSortOrder
} {
	const [field, order] = optionId.split(SORT_SEPARATOR)
	const sort = Object.values(PRODUCT_SORT_FIELD).find((value) => value === field)
	const direction = Object.values(SORT_ORDER).find((value) => value === order)

	return { sort: sort ?? PRODUCT_SORT_FIELD.createdAt, order: direction ?? SORT_ORDER.desc }
}

export function nextSortFor(
	current: { sort: TProductSortField; order: TSortOrder },
	field: string,
): { sort: TProductSortField; order: TSortOrder } {
	const { sort: nextField } = parseSortOptionId(`${field}${SORT_SEPARATOR}${SORT_ORDER.asc}`)

	if (nextField === current.sort) {
		const flipped = current.order === SORT_ORDER.asc ? SORT_ORDER.desc : SORT_ORDER.asc
		return { sort: nextField, order: flipped }
	}

	const startsDescending = NUMERIC_SORT_FIELDS.includes(nextField)
	return { sort: nextField, order: startsDescending ? SORT_ORDER.desc : SORT_ORDER.asc }
}

export function toTrashed(optionId: string): TProductTrashed {
	return (
		Object.values(PRODUCT_TRASHED).find((value) => value === optionId) ?? PRODUCT_TRASHED.without
	)
}
