import { TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { DeltaChip } from "@web/components/ui/charts"
import type { TStatView } from "@web/routes/_authenticated/dashboard/_hooks"
import type { ReactElement } from "react"

type TStatCardProps = {
	stat: TStatView
}

export function StatCard(props: TStatCardProps): ReactElement {
	const Icon = props.stat.icon

	return (
		<div className="flex flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default p-5">
			<div className="flex items-center gap-3">
				<span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent-100 text-accent-700 dark:bg-accent-900 dark:text-accent-200">
					<Icon className="size-5" />
				</span>
				<Typography variant={TYPOGRAPHY_VARIANT.label}>{props.stat.label}</Typography>
			</div>
			<Typography as="p" variant={TYPOGRAPHY_VARIANT.title} className="tabular-nums">
				{props.stat.value}
			</Typography>
			<div className="flex flex-wrap items-center gap-2">
				<DeltaChip direction={props.stat.deltaDirection} label={props.stat.deltaLabel} />
				<Typography variant={TYPOGRAPHY_VARIANT.caption}>{props.stat.caption}</Typography>
			</div>
		</div>
	)
}
