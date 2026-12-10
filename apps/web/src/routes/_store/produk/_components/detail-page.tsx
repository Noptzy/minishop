import { ImageGallery } from "@web/components/store"
import { SectionBoundary } from "@web/components/ui"
import { ProductDescription } from "@web/routes/_store/produk/_components/product-description"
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
			<div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-14 xl:items-stretch">
				<ImageGallery images={view.detail.images} name={view.detail.name} />
				<div className="flex flex-col gap-6 xl:[contain:size]">
					<ProductSummary />
					<PurchasePanel />
					<ProductDescription />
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
