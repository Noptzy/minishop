import { RiCalendarLine, RiShoppingBag3Line, RiUserLine } from "@remixicon/react"
import { TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import type { TDataColumn } from "@web/components/ui/data-table"
import { m } from "@web/libs/paraglide"
import { ORDER_SORT_FIELD } from "@web/routes/_authenticated/orders/_constants"
import type { TOrderRow } from "@web/routes/_authenticated/orders/_hooks"

export function orderColumns(): TDataColumn<TOrderRow>[] {
	return [
		{
			id: "code",
			header: m.orders_column_order(),
			cell: (row) => (
				<div className="flex min-w-0 items-center gap-3">
					<RiShoppingBag3Line className="size-5 shrink-0 text-foreground-icon-secondary" />
					<div className="flex min-w-0 flex-col">
						<Typography variant={TYPOGRAPHY_VARIANT.label}>{row.code}</Typography>
						<Typography variant={TYPOGRAPHY_VARIANT.caption}>{row.itemCountLabel}</Typography>
					</div>
				</div>
			),
		},
		{
			id: "customer",
			header: m.orders_column_customer(),
			cell: (row) => (
				<div className="flex min-w-0 items-center gap-3">
					<RiUserLine className="size-5 shrink-0 text-foreground-icon-secondary" />
					<div className="flex min-w-0 flex-col">
						<Typography variant={TYPOGRAPHY_VARIANT.label} className="truncate">
							{row.customerName}
						</Typography>
						<Typography variant={TYPOGRAPHY_VARIANT.caption}>{row.customerPhone}</Typography>
					</div>
				</div>
			),
		},
		{
			id: ORDER_SORT_FIELD.total,
			header: m.orders_column_total(),
			sortKey: ORDER_SORT_FIELD.total,
			isEnd: true,
			cell: (row) => <Typography variant={TYPOGRAPHY_VARIANT.label}>{row.totalLabel}</Typography>,
		},
		{
			id: ORDER_SORT_FIELD.createdAt,
			header: m.orders_column_date(),
			sortKey: ORDER_SORT_FIELD.createdAt,
			cell: (row) => (
				<div className="flex items-center gap-2">
					<RiCalendarLine className="size-4 shrink-0 text-foreground-icon-secondary" />
					<Typography variant={TYPOGRAPHY_VARIANT.paragraph}>{row.createdLabel}</Typography>
				</div>
			),
		},
	]
}
