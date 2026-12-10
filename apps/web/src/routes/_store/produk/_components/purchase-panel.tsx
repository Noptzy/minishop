import { RiFlashlightFill, RiShareLine, RiShoppingCartFill } from "@remixicon/react"
import { QuantityStepper } from "@web/components/store"
import { m } from "@web/libs/paraglide"
import { useProductDetail } from "@web/routes/_store/produk/_hooks"
import { useShareProduct } from "@web/routes/_store/produk/_hooks/use-share-product"
import type { ReactElement } from "react"

const PILL =
	"store-press store-ring inline-flex h-12 w-full items-center justify-center gap-2 rounded-full text-body-semibold outline-none disabled:pointer-events-none disabled:opacity-40"

export function PurchasePanel(): ReactElement {
	const view = useProductDetail()
	const share = useShareProduct()

	return (
		<div className="flex flex-col gap-4">
			{!view.isOut && (
				<div className="flex flex-col gap-2">
					<span className="text-body-medium text-text-primary">{m.store_quantity_title()}</span>
					<div className="flex flex-wrap items-center gap-3">
						<QuantityStepper
							value={view.quantity}
							max={view.maxQuantity}
							onChange={view.changeQuantity}
							name={view.detail.name}
						/>
						<span className="text-caption-1-regular tabular-nums text-text-tertiary">
							{m.store_stock_left({ stock: view.detail.stock })}
						</span>
					</div>
				</div>
			)}
			<button
				type="button"
				disabled={view.isOut}
				onClick={view.addToCart}
				className={`${PILL} bg-accent-600 text-text-white shadow-[0_4px_24px_0_rgb(41_98_231/0.24)] hover:bg-accent-700`}
			>
				<RiShoppingCartFill className="size-5" aria-hidden />
				{m.store_add_to_cart()}
			</button>
			<button
				type="button"
				disabled={view.isOut}
				onClick={view.buyNow}
				className={`${PILL} bg-text-primary text-background-full hover:bg-text-secondary`}
			>
				<RiFlashlightFill className="size-5" aria-hidden />
				{m.store_buy_now()}
			</button>
			<button
				type="button"
				onClick={() => void share(view.detail.name)}
				className={`${PILL} bg-background-primary-default text-text-primary shadow-sm ring-1 ring-inset ring-separator-border hover:bg-background-secondary-hover`}
			>
				<RiShareLine className="size-5" aria-hidden />
				{m.store_share()}
			</button>
			{view.isOut && (
				<p className="text-body-regular text-text-error-primary">{m.store_stock_out_detail()}</p>
			)}
		</div>
	)
}
