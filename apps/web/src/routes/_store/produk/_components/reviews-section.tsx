import { FilterChips, StorePager } from "@web/components/store"
import { SectionBoundary, TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import { RatingSummary } from "@web/routes/_store/produk/_components/rating-summary"
import { ReviewForm } from "@web/routes/_store/produk/_components/review-form"
import { ReviewList } from "@web/routes/_store/produk/_components/review-list"
import { useProductReviews } from "@web/routes/_store/produk/_hooks"
import type { ReactElement } from "react"

export function ReviewsSection(): ReactElement {
	const view = useProductReviews()

	return (
		<section id="ulasan" className="flex scroll-mt-24 flex-col gap-8">
			<Typography as="h2" variant={TYPOGRAPHY_VARIANT.title}>
				{m.store_reviews_section_title()}
			</Typography>
			<div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
				<div className="flex flex-col gap-6">
					<RatingSummary />
					<FilterChips
						chips={view.filterChips}
						value={view.selectedChip}
						label={m.store_review_filter_label()}
						onChange={view.selectChip}
					/>
					<FilterChips
						chips={view.sortChips}
						value={view.selectedSort}
						label={m.store_review_sort_label()}
						onChange={view.selectSort}
					/>
					<SectionBoundary>
						<ReviewList />
					</SectionBoundary>
					{view.meta.totalPages > 1 && (
						<StorePager
							page={view.meta.page}
							totalPages={view.meta.totalPages}
							hasNext={view.meta.hasNext}
							onChange={view.setPage}
						/>
					)}
				</div>
				<div className="self-start">
					<ReviewForm />
				</div>
			</div>
		</section>
	)
}
