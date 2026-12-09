import { createFileRoute } from "@tanstack/react-router"
import { PERMISSIONS, requirePermission } from "@web/libs/auth"
import { loadQueryData } from "@web/libs/tanstack-query"
import {
	categoryListQueryOptions,
	productListQueryOptions,
} from "@web/routes/_authenticated/products/_apis"
import { ProductsPage } from "@web/routes/_authenticated/products/_components"
import { productListSearchSchema } from "@web/routes/_authenticated/products/_schema"

export const Route = createFileRoute("/_authenticated/products/")({
	validateSearch: productListSearchSchema,
	beforeLoad: ({ context }) => requirePermission(context.session, PERMISSIONS.products.list),
	loaderDeps: ({ search }) => search,
	loader: ({ context, deps }) =>
		Promise.all([
			loadQueryData(context.queryClient, productListQueryOptions(deps)),
			loadQueryData(context.queryClient, categoryListQueryOptions()),
		]),
	component: ProductsPage,
})
