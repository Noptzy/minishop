import { RiAlertLine } from "@remixicon/react"
import { TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import type { TProductRow } from "@web/routes/_authenticated/products/_hooks"
import type { ReactElement } from "react"

type TProductStockCellProps = {
	row: TProductRow
}

export function ProductStockCell(props: TProductStockCellProps): ReactElement {
	const hasWarning = props.row.isLowStock || props.row.isOutOfStock

	return (
		<div className="flex flex-col items-end">
			<Typography variant={TYPOGRAPHY_VARIANT.label}>{props.row.stockLabel}</Typography>
			{hasWarning && (
				<span className="flex items-center gap-1 text-caption-1-medium text-text-error-primary">
					<RiAlertLine className="size-4" aria-hidden />
					{props.row.isOutOfStock && m.product_out_of_stock()}
					{props.row.isLowStock && m.product_low_stock()}
				</span>
			)}
		</div>
	)
}
