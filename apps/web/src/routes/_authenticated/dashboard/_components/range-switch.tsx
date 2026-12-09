import { SegmentedControl, SegmentedControlItem } from "@web/components/ui"
import { firstSelectedKey } from "@web/components/ui/data-table/selection-keys"
import { m } from "@web/libs/paraglide"
import {
	DASHBOARD_RANGE,
	type TDashboardRange,
} from "@web/routes/_authenticated/dashboard/_constants"
import { useDashboardRange } from "@web/routes/_authenticated/dashboard/_hooks"
import type { ReactElement } from "react"

function toRange(key: string): TDashboardRange {
	return Object.values(DASHBOARD_RANGE).find((range) => range === key) ?? DASHBOARD_RANGE.month
}

export function RangeSwitch(): ReactElement {
	const view = useDashboardRange()

	return (
		<SegmentedControl
			aria-label={m.dashboard_range_label()}
			selectedKeys={[view.range]}
			onSelectionChange={(keys) => view.select(toRange(firstSelectedKey(keys, view.range)))}
		>
			{view.options.map((option) => (
				<SegmentedControlItem key={option.id} id={option.id}>
					{option.label}
				</SegmentedControlItem>
			))}
		</SegmentedControl>
	)
}
