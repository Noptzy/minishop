import { useQuery } from "@tanstack/react-query"
import { storeCategoriesQueryOptions } from "@web/libs/storefront"

export function useStoreFooter() {
	const categories = useQuery({ ...storeCategoriesQueryOptions(), throwOnError: false })

	return { categories: categories.data ?? [] }
}
