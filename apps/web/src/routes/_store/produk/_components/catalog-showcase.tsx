import { CatalogBanners } from "@web/routes/_store/produk/_components/catalog-banners"
import { CatalogShelves } from "@web/routes/_store/produk/_components/catalog-shelves"
import { useCatalogShowcase } from "@web/routes/_store/produk/_hooks/use-catalog-showcase"
import type { ReactElement } from "react"

export function CatalogShowcase(): ReactElement {
	const view = useCatalogShowcase()

	return (
		<div className="flex flex-col gap-8">
			<CatalogBanners banners={view.banners} />
			<CatalogShelves shelves={view.shelves} />
		</div>
	)
}
