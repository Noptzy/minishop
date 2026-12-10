import { createFileRoute } from "@tanstack/react-router"
import { PERMISSIONS, requirePermission } from "@web/libs/auth"
import { loadQueryData } from "@web/libs/tanstack-query"
import {
	adminProductQueryOptions,
	productInsightsQueryOptions,
} from "@web/routes/_authenticated/products/_apis"
import { ProductDetailPage } from "@web/routes/_authenticated/products/_components"
import { productDetailSearchSchema } from "@web/routes/_authenticated/products/_schema"

export const Route = createFileRoute("/_authenticated/products/$productId")({
	validateSearch: productDetailSearchSchema,
	beforeLoad: ({ context }) => requirePermission(context.session, PERMISSIONS.products.list),
	loaderDeps: ({ search }) => ({ range: search.range }),
	loader: ({ context, params, deps }) =>
		Promise.all([
			loadQueryData(context.queryClient, adminProductQueryOptions(params.productId)),
			loadQueryData(context.queryClient, productInsightsQueryOptions(params.productId, deps.range)),
		]),
	component: ProductDetailPage,
})
