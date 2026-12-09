import { m } from "@web/libs/paraglide"
import { z } from "zod"

const PHONE_PATTERN = /^[0-9+() -]+$/

export const checkoutSchema = z.object({
	customerName: z
		.string()
		.trim()
		.min(1, m.field_required())
		.min(2, m.field_min())
		.max(120, m.field_max()),
	customerPhone: z
		.string()
		.trim()
		.min(1, m.field_required())
		.min(6, m.field_min())
		.max(32, m.field_max())
		.regex(PHONE_PATTERN, m.store_checkout_phone_invalid()),
	customerAddress: z
		.string()
		.trim()
		.min(1, m.field_required())
		.min(5, m.field_min())
		.max(500, m.field_max()),
})

export type TCheckoutValues = z.infer<typeof checkoutSchema>

export const EMPTY_CHECKOUT: TCheckoutValues = {
	customerName: "",
	customerPhone: "",
	customerAddress: "",
}

export function toCheckoutPayload(
	values: TCheckoutValues,
	items: { productId: string; quantity: number }[],
) {
	return {
		customerName: values.customerName.trim(),
		customerPhone: values.customerPhone.trim(),
		customerAddress: values.customerAddress.trim(),
		items,
	}
}
