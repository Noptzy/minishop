import { RiChat3Line } from "@remixicon/react"
import { CardEmpty, ChartCard } from "@web/components/ui"
import { categoryTint } from "@web/components/ui/charts"
import { SortSelect } from "@web/components/ui/data-table"
import { ProductLoadMore } from "@web/routes/_authenticated/products/_components/product-load-more"
import { StarRow } from "@web/routes/_authenticated/products/_components/star-row"
import { useProductReviews } from "@web/routes/_authenticated/products/_hooks"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

export function ProductReviewList(): ReactElement {
	const view = useProductReviews()

	return (
		<ChartCard
			icon={RiChat3Line}
			label={view.title}
			aside={
				<SortSelect
					options={view.sortOptions}
					value={view.sort}
					onChange={view.selectSort}
					triggerClassName="min-w-44 rounded-xl"
				/>
			}
		>
			{view.rows.length === 0 && <CardEmpty description={view.emptyDescription} />}
			{view.rows.length > 0 && (
				<ul className="flex flex-col overflow-hidden rounded-2xl bg-background-primary-default shadow-card">
					{view.rows.map((review) => (
						<li
							key={review.id}
							className="flex gap-3 border-b border-separator-border px-4 py-3.5 last:border-b-0"
						>
							<span
								className={cx(
									"flex size-9 shrink-0 items-center justify-center rounded-full text-caption-1-medium text-text-primary",
									categoryTint(review.tone),
								)}
								aria-hidden
							>
								{review.initials}
							</span>
							<div className="flex min-w-0 flex-1 flex-col gap-1">
								<div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
									<span className="truncate text-body-medium text-text-primary">
										{review.author}
									</span>
									<span className="shrink-0 text-caption-1-regular tabular-nums text-text-tertiary">
										{review.dateLabel}
									</span>
								</div>
								<StarRow filled={review.rating} label={review.ratingLabel} />
								<p
									className={cx(
										"text-body-regular break-words whitespace-pre-line",
										review.hasComment ? "text-text-primary" : "text-text-tertiary",
									)}
								>
									{review.comment}
								</p>
							</div>
						</li>
					))}
				</ul>
			)}
			<ProductLoadMore
				hasMore={view.hasMore}
				isLoading={view.isLoadingMore}
				label={view.loadMoreLabel}
				onLoad={view.loadMore}
			/>
		</ChartCard>
	)
}
