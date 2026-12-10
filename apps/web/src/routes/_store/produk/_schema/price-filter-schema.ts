import { m } from "@web/libs/paraglide"
import { MAX_FILTER_PRICE, type TPriceRange } from "@web/libs/storefront"
import { z } from "zod"

const digits = z
	.string()
	.regex(/^\d*$/, m.field_max())
	.refine((value) => value === "" || Number(value) <= MAX_FILTER_PRICE, m.field_max())

export const priceFilterSchema = z
	.object({ min: digits, max: digits })
	.refine(({ min, max }) => min === "" || max === "" || Number(max) >= Number(min), {
		message: m.store_filter_price_order(),
		path: ["max"],
	})

export type TPriceFilterValues = z.infer<typeof priceFilterSchema>

export const EMPTY_PRICE_FILTER: TPriceFilterValues = { min: "", max: "" }

export function toPriceValues(range: TPriceRange): TPriceFilterValues {
	return {
		min: range.min === undefined ? "" : String(range.min),
		max: range.max === undefined ? "" : String(range.max),
	}
}

export function toPriceRange(values: TPriceFilterValues): TPriceRange {
	return {
		min: values.min === "" ? undefined : Number(values.min),
		max: values.max === "" ? undefined : Number(values.max),
	}
}
