import { RiArrowRightSLine } from "@remixicon/react"
import { ProductGrid, StorePager } from "@web/components/store"
import { Button, EmptyState } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import { CatalogFilterBar } from "@web/routes/_store/produk/_components/catalog-filter-bar"
import { CatalogFilters } from "@web/routes/_store/produk/_components/catalog-filters"
import { CatalogShowcase } from "@web/routes/_store/produk/_components/catalog-showcase"
import { CatalogToolbar } from "@web/routes/_store/produk/_components/catalog-toolbar"
import { useCatalog } from "@web/routes/_store/produk/_hooks/use-catalog"
import type { ReactElement } from "react"

export function CatalogPage(): ReactElement {
	const view = useCatalog()
	const showsShowcase = !view.isFiltered && view.search.page === 1

	return (
		<div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6">
			<header className="flex flex-col items-center gap-3 text-center">
				<h1 className="text-title-1-semibold tracking-tighter text-text-primary sm:text-[2.5rem] sm:leading-tight">
					{view.title}
				</h1>
				<nav aria-label={m.layout_breadcrumb()}>
					<ol className="flex items-center gap-1 text-body-regular text-text-tertiary">
						<li>{view.breadcrumbRoot}</li>
						{view.activeCategoryName && (
							<>
								<li aria-hidden>
									<RiArrowRightSLine className="size-4" />
								</li>
								<li aria-current="page" className="text-text-primary">
									{view.activeCategoryName}
								</li>
							</>
						)}
					</ol>
				</nav>
			</header>
			<CatalogFilters />
			<CatalogFilterBar />
			{showsShowcase && <CatalogShowcase />}
			{showsShowcase && (
				<h2 className="text-title-1-semibold tracking-tight text-text-primary">
					{m.store_catalog_grid_title()}
				</h2>
			)}
			<CatalogToolbar />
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
