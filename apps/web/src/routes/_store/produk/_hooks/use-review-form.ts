import { getRouteApi } from "@tanstack/react-router"
import { useSelector } from "@tanstack/react-store"
import { applyServerFieldErrors, useAppForm } from "@web/components/ui/form"
import { m } from "@web/libs/paraglide"
import { useSubmitReview } from "@web/routes/_store/produk/_apis"
import { EMPTY_REVIEW, reviewSchema, toReviewPayload } from "@web/routes/_store/produk/_schema"
import { detailStore, renewReviewKey } from "@web/routes/_store/produk/_stores"
import type { FormEvent } from "react"

const detailRoute = getRouteApi("/_store/produk/$productId")

export function useReviewForm() {
	const { productId } = detailRoute.useParams()
	const submitReview = useSubmitReview(productId)
	const reviewKey = useSelector(detailStore, (state) => state.reviewKey)

	const form = useAppForm({
		defaultValues: EMPTY_REVIEW,
		validators: { onChange: reviewSchema, onSubmit: reviewSchema },
		onSubmit: async ({ value, formApi }) => {
			try {
				await submitReview.mutateAsync({
					payload: toReviewPayload(value),
					idempotencyKey: reviewKey,
				})
				renewReviewKey()
				formApi.reset()
			} catch (error) {
				applyServerFieldErrors(formApi, error)
			}
		},
	})

	return {
		form,
		title: m.store_review_form_title(),
		submit: (event: FormEvent<HTMLFormElement>) => {
			event.preventDefault()
			event.stopPropagation()
			void form.handleSubmit()
		},
	}
}
