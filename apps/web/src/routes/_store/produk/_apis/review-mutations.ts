import { useMutation, useQueryClient } from "@tanstack/react-query"
import { api, unwrap } from "@web/libs/api"
import { extractErrorMessage } from "@web/libs/errors"
import { m } from "@web/libs/paraglide"
import { storeKeys, type TStoreReview } from "@web/libs/storefront"
import { TOAST_TONE, useToast } from "@web/libs/toast"

type TSubmitReviewInput = {
	payload: { authorName: string; rating: number; comment: string | null }
	idempotencyKey: string
}

export function useSubmitReview(productId: string) {
	const queryClient = useQueryClient()
	const toast = useToast()

	return useMutation({
		mutationKey: storeKeys.submitReview(productId),
		mutationFn: async (input: TSubmitReviewInput) =>
			unwrap<TStoreReview>(
				await api.POST("/v1/products/{product}/reviews", {
					params: {
						path: { product: productId },
						header: { "Idempotency-Key": input.idempotencyKey },
					},
					body: input.payload,
				}),
				m.store_review_submit_failed(),
			),
		onSuccess: () => {
			toast.show({
				title: m.store_review_thanks(),
				description: m.store_review_thanks_description(),
				tone: TOAST_TONE.success,
			})
			return Promise.all([
				queryClient.invalidateQueries({ queryKey: storeKeys.reviewsRoot() }),
				queryClient.invalidateQueries({ queryKey: storeKeys.product(productId) }),
				queryClient.invalidateQueries({ queryKey: storeKeys.products() }),
			])
		},
		onError: (error) => toast.show({ title: extractErrorMessage(error), tone: TOAST_TONE.error }),
	})
}
