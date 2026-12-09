import { SORT_ORDER, type TSortOrder } from "@web/libs/constant"
import {
	ORDER_SORT_FIELD,
	type TOrderSortField,
} from "@web/routes/_authenticated/orders/_constants"

const SORT_SEPARATOR = ":"

export function toOrderSortOptionId(field: TOrderSortField, order: TSortOrder): string {
	return `${field}${SORT_SEPARATOR}${order}`
}

export function parseOrderSortOptionId(optionId: string): {
	sort: TOrderSortField
	order: TSortOrder
} {
	const [field, order] = optionId.split(SORT_SEPARATOR)
	const sort = Object.values(ORDER_SORT_FIELD).find((value) => value === field)
	const direction = Object.values(SORT_ORDER).find((value) => value === order)

	return { sort: sort ?? ORDER_SORT_FIELD.createdAt, order: direction ?? SORT_ORDER.desc }
}

export function nextOrderSortFor(
	current: { sort: TOrderSortField; order: TSortOrder },
	field: string,
): { sort: TOrderSortField; order: TSortOrder } {
	const { sort: nextField } = parseOrderSortOptionId(`${field}${SORT_SEPARATOR}${SORT_ORDER.asc}`)

	if (nextField === current.sort) {
		return {
			sort: nextField,
			order: current.order === SORT_ORDER.asc ? SORT_ORDER.desc : SORT_ORDER.asc,
		}
	}
	return { sort: nextField, order: SORT_ORDER.desc }
}
