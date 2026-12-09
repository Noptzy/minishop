import { createFileRoute } from "@tanstack/react-router"
import { storeProductQueryOptions, storeReviewsQueryOptions } from "@web/libs/storefront"
import { loadQueryData } from "@web/libs/tanstack-query"
import { DetailPage } from "@web/routes/_store/produk/_components"
import { relatedQuery } from "@web/routes/_store/produk/_hooks"
import { detailSearchSchema } from "@web/routes/_store/produk/_schema"

export const Route = createFileRoute("/_store/produk/$productId")({
	validateSearch: detailSearchSchema,
	loaderDeps: ({ search }) => search,
	loader: async ({ context, params, deps }) => {
		const product = await loadQueryData(
			context.queryClient,
			storeProductQueryOptions(params.productId),
		)

		await Promise.all([
			loadQueryData(
				context.queryClient,
				storeReviewsQueryOptions({
					productId: params.productId,
					rating: deps.rating,
					page: deps.reviewPage,
					sort: deps.reviewSort,
				}),
			),
			loadQueryData(context.queryClient, relatedQuery(product.category?.slug ?? "")),
		])
	},
	component: DetailPage,
})
