import { RiFlashlightLine, RiShoppingBag3Line } from "@remixicon/react"
import { QuantityStepper } from "@web/components/store"
import { Button, TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import { useProductDetail } from "@web/routes/_store/produk/_hooks"
import type { ReactElement } from "react"

export function PurchasePanel(): ReactElement {
	const view = useProductDetail()

	return (
		<div className="flex flex-col gap-4">
			{!view.isOut && (
				<div className="flex flex-wrap items-center gap-3">
					<Typography variant={TYPOGRAPHY_VARIANT.label}>{m.store_quantity_title()}</Typography>
					<QuantityStepper
						value={view.quantity}
						max={view.maxQuantity}
						onChange={view.changeQuantity}
						name={view.detail.name}
					/>
					<Typography variant={TYPOGRAPHY_VARIANT.caption} className="tabular-nums">
						{m.store_stock_left({ stock: view.detail.stock })}
					</Typography>
				</div>
			)}
			<div className="flex flex-wrap gap-3">
				<Button
					variant="secondary"
					leadingIcon={RiShoppingBag3Line}
					disabled={view.isOut}
					onClick={view.addToCart}
				>
					{m.store_add_to_cart()}
				</Button>
				<Button
					variant="primary"
					leadingIcon={RiFlashlightLine}
					disabled={view.isOut}
					onClick={view.buyNow}
				>
					{m.store_buy_now()}
				</Button>
			</div>
			{view.isOut && (
				<Typography variant={TYPOGRAPHY_VARIANT.paragraph} className="text-text-error-primary">
					{m.store_stock_out_detail()}
				</Typography>
			)}
		</div>
	)
}
