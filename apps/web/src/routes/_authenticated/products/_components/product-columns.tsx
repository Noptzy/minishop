import { TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import type { TDataColumn } from "@web/components/ui/data-table"
import { m } from "@web/libs/paraglide"
import { ProductCell } from "@web/routes/_authenticated/products/_components/product-cell"
import { ProductRowActions } from "@web/routes/_authenticated/products/_components/product-row-actions"
import { ProductStockCell } from "@web/routes/_authenticated/products/_components/product-stock-cell"
import { PRODUCT_SORT_FIELD } from "@web/routes/_authenticated/products/_constants"
import type { TProductRow } from "@web/routes/_authenticated/products/_hooks"

type TProductActions = {
	requestEdit: (row: TProductRow) => void
	requestAdjust: (row: TProductRow) => void
	requestRemove: (row: TProductRow) => void
	requestRestore: (row: TProductRow) => void
}

export function productColumns(actions: TProductActions): TDataColumn<TProductRow>[] {
	return [
		{
			id: PRODUCT_SORT_FIELD.name,
			header: m.products_column_product(),
			sortKey: PRODUCT_SORT_FIELD.name,
			cell: (row) => <ProductCell row={row} />,
		},
		{
			id: PRODUCT_SORT_FIELD.price,
			header: m.products_column_price(),
			sortKey: PRODUCT_SORT_FIELD.price,
			isEnd: true,
			cell: (row) => <Typography variant={TYPOGRAPHY_VARIANT.label}>{row.priceLabel}</Typography>,
		},
		{
			id: PRODUCT_SORT_FIELD.stock,
			header: m.products_column_stock(),
			sortKey: PRODUCT_SORT_FIELD.stock,
			isEnd: true,
			cell: (row) => <ProductStockCell row={row} />,
		},
		{
			id: PRODUCT_SORT_FIELD.updatedAt,
			header: m.products_column_updated(),
			sortKey: PRODUCT_SORT_FIELD.updatedAt,
			cell: (row) => (
				<Typography variant={TYPOGRAPHY_VARIANT.paragraph}>{row.updatedLabel}</Typography>
			),
		},
		{
			id: "actions",
			header: m.products_column_actions(),
			isEnd: true,
			cell: (row) => (
				<ProductRowActions
					row={row}
					onEdit={actions.requestEdit}
					onAdjust={actions.requestAdjust}
					onRemove={actions.requestRemove}
					onRestore={actions.requestRestore}
				/>
			),
		},
	]
}
