import type { QueryClient } from "@tanstack/react-query"
import { DOMAIN_ROOT_KEY } from "@web/libs/tanstack-query"
import { productKeys } from "@web/routes/_authenticated/products/_apis/product-keys"

export function refreshProductData(queryClient: QueryClient): Promise<unknown> {
	return Promise.all([
		queryClient.invalidateQueries({ queryKey: productKeys.all }),
		queryClient.invalidateQueries({ queryKey: DOMAIN_ROOT_KEY.audit }),
		queryClient.invalidateQueries({ queryKey: DOMAIN_ROOT_KEY.dashboard }),
	])
}
