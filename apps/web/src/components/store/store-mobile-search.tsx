import { StoreSearch } from "@web/components/store/store-search"
import { useStoreHeader } from "@web/components/store/use-store-header"
import type { ReactElement } from "react"

export function StoreMobileSearch(): ReactElement {
	const view = useStoreHeader()

	return (
		<div className="mx-auto w-full max-w-7xl px-4 pb-2 sm:px-6 md:hidden">
			<StoreSearch onSubmit={view.search} />
		</div>
	)
}
