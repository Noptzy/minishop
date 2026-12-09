import { createFileRoute } from "@tanstack/react-router"
import {
	catalogSearchSchema,
	storeCategoriesQueryOptions,
	storeProductListQueryOptions,
} from "@web/libs/storefront"
import { loadQueryData } from "@web/libs/tanstack-query"
import { CatalogPage } from "@web/routes/_store/produk/_components"

export const Route = createFileRoute("/_store/produk/")({
	validateSearch: catalogSearchSchema,
	loaderDeps: ({ search }) => search,
	loader: ({ context, deps }) =>
		Promise.all([
			loadQueryData(context.queryClient, storeProductListQueryOptions(deps)),
			loadQueryData(context.queryClient, storeCategoriesQueryOptions()),
		]),
	component: CatalogPage,
})
