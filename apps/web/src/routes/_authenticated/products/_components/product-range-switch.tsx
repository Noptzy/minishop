import { SegmentedControl, SegmentedControlItem } from "@web/components/ui"
import { useProductRange } from "@web/routes/_authenticated/products/_hooks"
import type { ReactElement } from "react"

export function ProductRangeSwitch(): ReactElement {
	const view = useProductRange()

	return (
		<div className="flex flex-wrap items-center justify-between gap-3">
			<p className="text-body-medium text-text-secondary">{view.label}</p>
			<SegmentedControl
				aria-label={view.label}
				selectedKeys={[view.range]}
				onSelectionChange={view.selectKeys}
				className="rounded-full"
				thumbClassName="rounded-full shadow-card"
			>
				{view.options.map((option) => (
					<SegmentedControlItem
						key={option.id}
						id={option.id}
						className="h-8 rounded-full px-3.5 text-body-medium"
					>
						{option.label}
					</SegmentedControlItem>
				))}
			</SegmentedControl>
		</div>
	)
}
