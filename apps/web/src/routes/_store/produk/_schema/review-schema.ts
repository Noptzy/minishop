import { m } from "@web/libs/paraglide"
import { z } from "zod"

const MAX_NAME = 80
const MIN_NAME = 2
const MAX_COMMENT = 1000

export const reviewSchema = z.object({
	authorName: z
		.string()
		.trim()
		.min(1, m.field_required())
		.min(MIN_NAME, m.field_min())
		.max(MAX_NAME, m.field_max()),
	rating: z.number().int().min(1, m.store_review_rating_required()).max(5),
	comment: z.string().trim().max(MAX_COMMENT, m.field_max()),
})

export type TReviewValues = z.infer<typeof reviewSchema>

export const EMPTY_REVIEW: TReviewValues = { authorName: "", rating: 0, comment: "" }

export function toReviewPayload(values: TReviewValues) {
	return {
		authorName: values.authorName.trim(),
		rating: values.rating,
		comment: values.comment.trim() === "" ? null : values.comment.trim(),
	}
}
