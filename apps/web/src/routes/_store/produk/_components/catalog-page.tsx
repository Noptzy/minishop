import { ProductGrid, StorePager } from "@web/components/store"
import { Button, EmptyState, TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import { CatalogFilters } from "@web/routes/_store/produk/_components/catalog-filters"
import { useCatalog } from "@web/routes/_store/produk/_hooks/use-catalog"
import type { ReactElement } from "react"

export function CatalogPage(): ReactElement {
	const view = useCatalog()

	return (
		<div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6">
			<header className="flex flex-col gap-2">
				<Typography as="h1" variant={TYPOGRAPHY_VARIANT.title}>
					{m.store_catalog_title()}
				</Typography>
				<Typography variant={TYPOGRAPHY_VARIANT.subTitle}>
					{m.store_catalog_description()}
				</Typography>
			</header>
			<CatalogFilters />
			{view.cards.length === 0 && (
				<EmptyState
					title={m.store_catalog_empty_title()}
					description={m.store_catalog_empty_description()}
					action={
						view.isFiltered && (
							<Button variant="secondary" size="small" onClick={view.clearFilters}>
								{m.list_clear_filters()}
							</Button>
						)
					}
				/>
			)}
			{view.cards.length > 0 && (
				<>
					<Typography variant={TYPOGRAPHY_VARIANT.caption} className="tabular-nums">
						{view.resultLabel}
					</Typography>
					<ProductGrid cards={view.cards} />
					<StorePager
						page={view.meta.page}
						totalPages={view.meta.totalPages}
						hasNext={view.meta.hasNext}
						onChange={view.setPage}
					/>
				</>
			)}
		</div>
	)
}
