import { m } from "@web/libs/paraglide"
import { PRODUCT_LIMIT } from "@web/routes/_authenticated/products/_constants"
import { z } from "zod"

const SIGNED_NUMBER = /^-?\d+$/

export const stockAdjustSchema = z.object({
	delta: z
		.string()
		.trim()
		.min(1, m.field_required())
		.regex(SIGNED_NUMBER, m.field_integer())
		.refine((value) => Number(value) !== 0, m.field_required())
		.refine((value) => Math.abs(Number(value)) <= PRODUCT_LIMIT.adjustmentMax, m.field_max()),
	reason: z.string().trim().max(PRODUCT_LIMIT.reasonMax, m.field_max()),
})

export type TStockAdjustValues = z.infer<typeof stockAdjustSchema>

export const EMPTY_STOCK_ADJUST: TStockAdjustValues = { delta: "", reason: "" }

export function toAdjustPayload(values: TStockAdjustValues) {
	return {
		delta: Number(values.delta),
		reason: values.reason === "" ? null : values.reason,
	}
}
