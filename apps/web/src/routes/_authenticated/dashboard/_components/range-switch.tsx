import { SegmentedControl, SegmentedControlItem } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import { useDashboardRange } from "@web/routes/_authenticated/dashboard/_hooks"
import type { ReactElement } from "react"

export function RangeSwitch(): ReactElement {
	const view = useDashboardRange()

	return (
		<SegmentedControl
			aria-label={m.dashboard_range_label()}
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
	)
}
