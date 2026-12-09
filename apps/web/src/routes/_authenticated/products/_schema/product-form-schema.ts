import { m } from "@web/libs/paraglide"
import { PRODUCT_LIMIT } from "@web/routes/_authenticated/products/_constants"
import { z } from "zod"

const WHOLE_NUMBER = /^\d+$/
const LINE_BREAK = /\r?\n/

export function splitImageUrls(raw: string): string[] {
	return raw
		.split(LINE_BREAK)
		.map((line) => line.trim())
		.filter(Boolean)
}

const wholeNumber = (max: number) =>
	z
		.string()
		.trim()
		.min(1, m.field_required())
		.regex(WHOLE_NUMBER, m.field_integer())
		.refine((value) => Number(value) <= max, m.field_max())

const imageUrlsField = z.string().superRefine((raw, context) => {
	const urls = splitImageUrls(raw)
	const isTooMany = urls.length > PRODUCT_LIMIT.imageMax
	const isDuplicate = new Set(urls).size !== urls.length
	const isInvalid = urls.some((url) => !z.url({ protocol: /^https?$/ }).safeParse(url).success)
	const isTooLong = urls.some((url) => url.length > PRODUCT_LIMIT.imageUrlMax)

	if (isTooMany || isTooLong) context.addIssue({ code: "custom", message: m.field_max() })
	else if (isInvalid) context.addIssue({ code: "custom", message: m.field_url() })
	else if (isDuplicate) context.addIssue({ code: "custom", message: m.field_distinct() })
})

export const productFormSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, m.field_required())
		.min(PRODUCT_LIMIT.nameMin, m.field_min())
		.max(PRODUCT_LIMIT.nameMax, m.field_max()),
	description: z
		.string()
		.trim()
		.min(1, m.field_required())
		.max(PRODUCT_LIMIT.descriptionMax, m.field_max()),
	price: wholeNumber(PRODUCT_LIMIT.priceMax),
	categoryId: z.string().min(1, m.field_required()),
	stock: wholeNumber(PRODUCT_LIMIT.stockMax),
	imageUrls: imageUrlsField,
})

export type TProductFormValues = z.infer<typeof productFormSchema>

export const EMPTY_PRODUCT: TProductFormValues = {
	name: "",
	description: "",
	price: "",
	categoryId: "",
	stock: "0",
	imageUrls: "",
}
