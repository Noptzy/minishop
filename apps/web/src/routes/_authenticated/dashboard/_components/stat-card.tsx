import { RiArrowDownCircleFill, RiArrowUpCircleFill, RiInformationFill } from "@remixicon/react"
import { Tooltip, TooltipTrigger } from "@web/components/ui"
import type { TStatView } from "@web/routes/_authenticated/dashboard/_hooks"
import type { TStatTone } from "@web/routes/_authenticated/dashboard/_hooks/to-stats"
import { cx } from "@web/utils/cx"
import type { CSSProperties, ReactElement } from "react"
import { Focusable } from "react-aria-components"

type TStatCardProps = {
	stat: TStatView
	order: number
}

const TILE: Record<TStatTone, string> = {
	emerald: "bg-(image:--gradient-stat-tile-emerald)",
	blue: "bg-(image:--gradient-stat-tile-blue)",
	purple: "bg-(image:--gradient-stat-tile-purple)",
	orange: "bg-(image:--gradient-stat-tile-orange)",
}

const PILL: Record<TStatView["deltaDirection"], string> = {
	up: "bg-status-lime-background text-status-lime-text",
	down: "bg-status-rose-background text-status-rose-text",
	flat: "bg-badge-neutral-background text-text-secondary",
	new: "bg-badge-new-background text-badge-new-text",
}

export function StatCard(props: TStatCardProps): ReactElement {
	const Icon = props.stat.icon
	const Arrow = props.stat.deltaDirection === "down" ? RiArrowDownCircleFill : RiArrowUpCircleFill

	return (
		<section
			className="dashboard-card-in flex min-w-0 flex-col rounded-3xl bg-background-secondary-default p-2"
			style={{ "--stagger": props.order } as CSSProperties}
		>
			<div className="flex items-center gap-2.5 p-2">
				<span
					className={cx(
						"flex size-9 shrink-0 items-center justify-center rounded-2lg text-text-white shadow-card",
						TILE[props.stat.tone],
					)}
				>
					<Icon className="size-[18px]" aria-hidden />
				</span>
				<h2 className="min-w-0 flex-1 truncate text-body-medium text-text-secondary">
					{props.stat.label}
				</h2>
				<TooltipTrigger delay={200}>
					<Focusable>
						<button
							type="button"
							aria-label={props.stat.hintLabel}
							className="flex size-6 shrink-0 items-center justify-center rounded-full text-foreground-icon-tertiary outline-none transition-colors duration-150 hover:text-foreground-icon-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring"
						>
							<RiInformationFill className="size-[18px]" aria-hidden />
						</button>
					</Focusable>
					<Tooltip>{props.stat.hint}</Tooltip>
				</TooltipTrigger>
			</div>
			<p className="truncate px-2 pt-1 pb-3 text-title-1-medium tabular-nums text-text-primary">
				{props.stat.value}
			</p>
			<div className="mt-auto flex items-center justify-between gap-2 rounded-2lg bg-background-inner-default py-1.5 ps-2.5 pe-1.5 shadow-card">
				<p className="truncate text-body-2-regular text-text-secondary">{props.stat.caption}</p>
				<span
					className={cx(
						"flex shrink-0 items-center gap-1 rounded-full py-0.5 ps-1 pe-2",
						PILL[props.stat.deltaDirection],
					)}
				>
					{props.stat.deltaDirection !== "new" && props.stat.deltaDirection !== "flat" && (
						<Arrow className="size-4" aria-hidden />
					)}
					<span className="text-body-2-medium tabular-nums">{props.stat.deltaLabel}</span>
				</span>
			</div>
		</section>
	)
}
