import { ImageGallery } from "@web/components/store"
import { SectionBoundary } from "@web/components/ui"
import { ProductSummary } from "@web/routes/_store/produk/_components/product-summary"
import { PurchasePanel } from "@web/routes/_store/produk/_components/purchase-panel"
import { RelatedProducts } from "@web/routes/_store/produk/_components/related-products"
import { ReviewsSection } from "@web/routes/_store/produk/_components/reviews-section"
import { useProductDetail } from "@web/routes/_store/produk/_hooks"
import type { ReactElement } from "react"

export function DetailPage(): ReactElement {
	const view = useProductDetail()

	return (
		<div className="mx-auto flex max-w-7xl flex-col gap-16 px-4 py-10 sm:px-6">
			<div className="grid gap-10 lg:grid-cols-2">
				<ImageGallery images={view.detail.images} name={view.detail.name} />
				<div className="flex flex-col gap-8">
					<ProductSummary />
					<PurchasePanel />
				</div>
			</div>
			<SectionBoundary>
				<ReviewsSection />
			</SectionBoundary>
			<SectionBoundary>
				<RelatedProducts />
			</SectionBoundary>
		</div>
	)
}
