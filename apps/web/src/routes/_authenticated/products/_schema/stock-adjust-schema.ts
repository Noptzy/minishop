import { m } from "@web/libs/paraglide"
import { PRODUCT_LIMIT } from "@web/routes/_authenticated/products/_constants"
import { z } from "zod"

const SIGNED_NUMBER = /^[+-]?\d+$/

const MAX_LABEL = PRODUCT_LIMIT.adjustmentMax.toLocaleString("id-ID")

export function createStockAdjustSchema(currentStock: number) {
	return z.object({
		delta: z
			.string()
			.trim()
			.min(1, m.field_required())
			.regex(SIGNED_NUMBER, m.stock_delta_invalid())
			.refine((value) => Number(value) !== 0, m.stock_delta_zero())
			.refine(
				(value) => Math.abs(Number(value)) <= PRODUCT_LIMIT.adjustmentMax,
				m.stock_delta_too_large({ max: MAX_LABEL }),
			)
			.refine(
				(value) => currentStock + Number(value) >= 0,
				m.stock_delta_below_zero({ stock: currentStock }),
			),
		reason: z.string().trim().max(PRODUCT_LIMIT.reasonMax, m.field_max()),
	})
}

export type TStockAdjustValues = z.infer<ReturnType<typeof createStockAdjustSchema>>

export const EMPTY_STOCK_ADJUST: TStockAdjustValues = { delta: "", reason: "" }

export function toAdjustPayload(values: TStockAdjustValues) {
	return {
		delta: Number(values.delta),
		reason: values.reason === "" ? null : values.reason,
	}
}
