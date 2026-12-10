import { RiEqualizerLine } from "@remixicon/react"
import { Button, CloseButton, Switch } from "@web/components/ui"
import { Drawer, DrawerTrigger } from "@web/components/ui/base/drawer/drawer"
import { m } from "@web/libs/paraglide"
import { filterPillClass } from "@web/routes/_store/produk/_components/filter-pill-class"
import { PricePanel } from "@web/routes/_store/produk/_components/price-panel"
import { RatingPanel } from "@web/routes/_store/produk/_components/rating-panel"
import { useCatalogFilters } from "@web/routes/_store/produk/_hooks/use-catalog-filters"
import type { ReactElement } from "react"

const NOTHING = () => undefined

export function FilterDrawer(): ReactElement {
	const view = useCatalogFilters()

	return (
		<DrawerTrigger>
			<Button
				variant="secondary"
				size="medium"
				leadingIcon={RiEqualizerLine}
				aria-label={m.store_filters_open()}
				className={filterPillClass(view.activeCount > 0)}
			>
				{view.activeCount > 0 && (
					<span
						role="img"
						aria-label={m.store_filters_active({ count: view.activeCount })}
						className="grid size-5 place-items-center rounded-full bg-accent-600 text-caption-1-medium tabular-nums text-text-white"
					>
						{view.activeCount}
					</span>
				)}
			</Button>
			<Drawer size="md" aria-label={m.store_filters_title()}>
				{({ close }) => (
					<div className="flex min-h-0 flex-1 flex-col">
						<div className="flex items-center justify-between gap-3 p-6 pb-4">
							<h2 className="text-title-2-semibold tracking-tight text-text-primary">
								{m.store_filters_title()}
							</h2>
							<CloseButton aria-label={m.store_filters_close()} onClick={close} />
						</div>
						<div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-6 pb-6">
							<Switch isSelected={view.isInStock} onChange={view.setInStock}>
								<span className="flex flex-col">
									<span className="text-body-medium text-text-primary">
										{m.store_filter_in_stock()}
									</span>
									<span className="text-body-regular text-text-tertiary">
										{m.store_filter_in_stock_hint()}
									</span>
								</span>
							</Switch>
							<section className="flex flex-col gap-2">
								<h3 className="text-body-semibold text-text-primary">{m.store_filter_rating()}</h3>
								<RatingPanel />
							</section>
							<section className="flex flex-col gap-3">
								<h3 className="text-body-semibold text-text-primary">{m.store_filter_price()}</h3>
								<PricePanel onDone={NOTHING} doneLabel={m.store_filter_apply()} />
							</section>
						</div>
						<div className="flex items-center justify-between gap-3 border-t border-separator-border p-4">
							<Button variant="ghost" size="medium" onClick={view.resetAll}>
								{m.store_filter_reset_all()}
							</Button>
							<Button variant="primary" size="medium" onClick={close} className="rounded-full">
								{m.store_filter_show_results()}
							</Button>
						</div>
					</div>
				)}
			</Drawer>
		</DrawerTrigger>
	)
}
