import { RatingStars } from "@web/components/store"
import { TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import { useProductDetail } from "@web/routes/_store/produk/_hooks"
import type { ReactElement } from "react"

export function RatingSummary(): ReactElement {
	const view = useProductDetail()
	const detail = view.detail

	return (
		<div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-10">
			<div className="flex flex-col items-start gap-2">
				<Typography variant={TYPOGRAPHY_VARIANT.title} className="text-5xl tabular-nums">
					{detail.ratingValue === null ? "-" : detail.ratingLabel}
				</Typography>
				<RatingStars
					value={detail.ratingValue}
					size="lg"
					label={m.store_rating_label({ rating: detail.ratingLabel })}
				/>
				<Typography variant={TYPOGRAPHY_VARIANT.caption}>{detail.ratingCountLabel}</Typography>
			</div>
			<ul className="flex min-w-0 flex-1 flex-col gap-2">
				{detail.breakdown.map((row) => (
					<li key={row.stars} className="flex items-center gap-3" aria-label={row.label}>
						<Typography
							as="span"
							variant={TYPOGRAPHY_VARIANT.caption}
							className="w-6 text-end tabular-nums"
						>
							{row.stars}
						</Typography>
						<div className="h-2 flex-1 overflow-hidden rounded-full bg-background-tertiary-default">
							<div
								className="h-full rounded-full bg-accent-600"
								style={{ width: `${row.percent}%` }}
							/>
						</div>
						<Typography as="span" variant={TYPOGRAPHY_VARIANT.caption} className="w-8 tabular-nums">
							{row.count}
						</Typography>
					</li>
				))}
			</ul>
		</div>
	)
}
