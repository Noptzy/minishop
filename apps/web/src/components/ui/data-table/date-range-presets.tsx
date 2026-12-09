import {
	SegmentedControl,
	SegmentedControlItem,
} from "@web/components/ui/base/segmented-control/segmented-control"
import { firstSelectedKey } from "@web/components/ui/data-table/selection-keys"
import { DATE_RANGE, type TDateRange } from "@web/libs/constant"
import { m } from "@web/libs/paraglide"
import type { ReactElement } from "react"

type TDateRangePresetsProps = {
	value: TDateRange
	onChange: (range: TDateRange) => void
}

function presetLabels(): Record<TDateRange, string> {
	return {
		[DATE_RANGE.day]: m.range_day(),
		[DATE_RANGE.week]: m.range_week(),
		[DATE_RANGE.month]: m.range_month(),
		[DATE_RANGE.year]: m.range_year(),
		[DATE_RANGE.all]: m.range_all(),
	}
}

export function DateRangePresets(props: TDateRangePresetsProps): ReactElement {
	const labels = presetLabels()

	return (
		<SegmentedControl
			aria-label={m.range_label()}
			selectedKeys={[props.value]}
			onSelectionChange={(keys) => props.onChange(toDateRange(firstSelectedKey(keys, props.value)))}
		>
			{Object.values(DATE_RANGE).map((range) => (
				<SegmentedControlItem key={range} id={range}>
					{labels[range]}
				</SegmentedControlItem>
			))}
		</SegmentedControl>
	)
}

function toDateRange(key: string): TDateRange {
	return Object.values(DATE_RANGE).find((range) => range === key) ?? DATE_RANGE.week
}
