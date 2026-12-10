import { m } from "@web/libs/paraglide"
import { FilterFooter } from "@web/routes/_store/produk/_components/filter-footer"
import { usePricePanel } from "@web/routes/_store/produk/_hooks/use-price-panel"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

type TPricePanelProps = {
	onDone: () => void
	doneLabel?: string
}

export function PricePanel(props: TPricePanelProps): ReactElement {
	const view = usePricePanel(props.onDone)

	return (
		<form noValidate onSubmit={view.submit} className="flex flex-col gap-4">
			<ul className="flex flex-wrap gap-2">
				{view.options.map((option) => (
					<li key={option.id}>
						<button
							type="button"
							aria-pressed={view.selectedId === option.id}
							onClick={() => view.choose(option.range)}
							className={cx(
								"store-press store-ring h-9 rounded-full px-3 text-body-medium outline-none ring-1 ring-inset transition-colors",
								view.selectedId === option.id
									? "bg-accent-100 text-accent-700 ring-accent-600 dark:bg-accent-900 dark:text-accent-200"
									: "bg-background-secondary-default text-text-primary ring-separator-border hover:bg-background-secondary-hover",
							)}
						>
							{option.label}
						</button>
					</li>
				))}
			</ul>
			<div className="grid grid-cols-2 gap-3">
				<view.form.AppField name="min">
					{(field) => (
						<field.FieldInput
							label={m.store_filter_price_min()}
							placeholder={m.store_filter_price_placeholder()}
							inputMode="numeric"
							isThousandsGrouped
						/>
					)}
				</view.form.AppField>
				<view.form.AppField name="max">
					{(field) => (
						<field.FieldInput
							label={m.store_filter_price_max()}
							placeholder={m.store_filter_price_placeholder()}
							inputMode="numeric"
							isThousandsGrouped
						/>
					)}
				</view.form.AppField>
			</div>
			<FilterFooter onReset={view.reset} doneLabel={props.doneLabel} />
		</form>
	)
}
