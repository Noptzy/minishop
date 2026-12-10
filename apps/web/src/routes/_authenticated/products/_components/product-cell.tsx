import { RiDeleteBinLine, RiImageLine } from "@remixicon/react"
import { Link } from "@tanstack/react-router"
import { TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import type { TProductRow } from "@web/routes/_authenticated/products/_hooks"
import type { ReactElement } from "react"

type TProductCellProps = {
	row: TProductRow
}

export function ProductCell(props: TProductCellProps): ReactElement {
	return (
		<div className="flex min-w-0 items-center gap-3">
			<span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-background-secondary-default">
				{props.row.imageUrl && (
					<img
						src={props.row.imageUrl}
						alt=""
						width={48}
						height={48}
						loading="lazy"
						className="size-12 object-cover"
					/>
				)}
				{!props.row.imageUrl && (
					<RiImageLine className="size-5 text-foreground-icon-tertiary" aria-hidden />
				)}
			</span>
			<div className="flex min-w-0 flex-col">
				<Link
					to="/products/$productId"
					params={{ productId: props.row.id }}
					className="truncate rounded-sm text-body-medium text-text-primary outline-none underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-border-focus-ring"
				>
					{props.row.name}
				</Link>
				<Typography variant={TYPOGRAPHY_VARIANT.caption} className="truncate">
					{props.row.categoryName}
				</Typography>
				{props.row.isDeleted && (
					<span className="flex items-center gap-1 text-caption-1-medium text-text-error-primary">
						<RiDeleteBinLine className="size-4" aria-hidden />
						{m.product_deleted_badge()}
					</span>
				)}
			</div>
		</div>
	)
}
