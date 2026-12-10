import { m } from "@web/libs/paraglide"
import { parseOrderNumber } from "@web/libs/storefront"
import { z } from "zod"

export const orderLookupSchema = z.object({
	number: z
		.string()
		.trim()
		.min(1, m.field_required())
		.refine((value) => parseOrderNumber(value) !== null, m.store_lookup_invalid()),
})

export type TOrderLookupValues = z.infer<typeof orderLookupSchema>

export const EMPTY_ORDER_LOOKUP: TOrderLookupValues = { number: "" }
