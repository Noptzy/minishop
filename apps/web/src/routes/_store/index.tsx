import { createFileRoute } from "@tanstack/react-router"
import { storeCategoriesQueryOptions } from "@web/libs/storefront"
import { loadQueryData } from "@web/libs/tanstack-query"
import { HomePage } from "@web/routes/_store/_components"
import { homeProductsQuery, homeReviewsQuery } from "@web/routes/_store/_hooks/use-home"

export const Route = createFileRoute("/_store/")({
	loader: ({ context }) =>
		Promise.all([
			loadQueryData(context.queryClient, homeProductsQuery()),
			loadQueryData(context.queryClient, storeCategoriesQueryOptions()),
			loadQueryData(context.queryClient, homeReviewsQuery()),
		]),
	component: HomePage,
})
