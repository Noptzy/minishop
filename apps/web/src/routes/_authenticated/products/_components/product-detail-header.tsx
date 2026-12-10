import { RiArrowLeftSLine, RiDeleteBinLine, RiImageLine } from "@remixicon/react"
import { Link } from "@tanstack/react-router"
import { ProductDetailActions } from "@web/routes/_authenticated/products/_components/product-detail-actions"
import { ProductFacts } from "@web/routes/_authenticated/products/_components/product-facts"
import { useProductDetail } from "@web/routes/_authenticated/products/_hooks"
import type { ReactElement } from "react"

export function ProductDetailHeader(): ReactElement {
	const view = useProductDetail()
	const header = view.header

	return (
		<div className="flex flex-col gap-3">
			<Link
				to="/products"
				className="flex h-8 items-center gap-1 self-start rounded-lg pe-2.5 text-body-2-medium text-text-secondary outline-none transition-colors duration-150 hover:text-text-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring"
			>
				<RiArrowLeftSLine className="size-5" aria-hidden />
				{view.backLabel}
			</Link>
			<section className="dashboard-card-in flex flex-col gap-5 rounded-3xl bg-background-secondary-default p-4 sm:p-5">
				<div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
					<div className="flex min-w-0 items-start gap-4">
						<span className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-background-primary-default shadow-card sm:size-24">
							{header.imageUrl && (
								<img src={header.imageUrl} alt="" className="size-full object-cover" />
							)}
							{!header.imageUrl && (
								<RiImageLine className="size-7 text-foreground-icon-tertiary" aria-hidden />
							)}
						</span>
						<div className="flex min-w-0 flex-col gap-1 pt-1">
							<p className="text-body-2-medium text-text-secondary">{header.categoryName}</p>
							<h1 className="text-title-2-semibold break-words text-text-primary">{header.name}</h1>
							<p className="text-caption-1-regular text-text-tertiary">{header.datesLabel}</p>
							{header.isDeleted && (
								<p className="flex items-center gap-1 text-body-2-medium text-text-error-primary">
									<RiDeleteBinLine className="size-4" aria-hidden />
									{header.deletedNote}
								</p>
							)}
						</div>
					</div>
					<ProductDetailActions view={view} />
				</div>
				<ProductFacts facts={header.facts} />
			</section>
		</div>
	)
}
