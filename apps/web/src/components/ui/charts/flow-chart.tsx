import { categoryBand, categoryFill, categoryTint } from "@web/components/ui/charts/chart-palette"
import type { TChartTip } from "@web/components/ui/charts/chart-tip"
import { ChartTooltip } from "@web/components/ui/charts/chart-tooltip"
import { useChartTooltip } from "@web/components/ui/charts/use-chart-tooltip"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

export const FLOW_SIZE = { width: 100, height: 100, nodeWidth: 0, gap: 3.2 } as const

export type TFlowNodeView = {
	id: string
	label: string
	caption: string
	top: number
	height: number
	tone: number
	tip: TChartTip
}

export type TFlowLinkView = { id: string; path: string; tone: number; tip: TChartTip }

export type TFlowGroupView = {
	id: string
	label: string
	amountLabel: string
	tone: number
	items: { id: string; label: string; amountLabel: string; widthPercent: number }[]
}

export type TFlowView = {
	sources: TFlowNodeView[]
	targets: TFlowNodeView[]
	links: TFlowLinkView[]
	groups: TFlowGroupView[]
}

type TFlowChartProps = {
	view: TFlowView
	label: string
	sourceHeading: string
	targetHeading: string
}

export function FlowChart(props: TFlowChartProps): ReactElement {
	const tooltip = useChartTooltip()

	return (
		<>
			<div className="hidden flex-1 flex-col sm:flex">
				<div className="flex justify-between px-1 text-caption-1-medium text-text-secondary">
					<span>{props.sourceHeading}</span>
					<span>{props.targetHeading}</span>
				</div>
				<div className="relative mt-2 min-h-[300px] flex-1" role="img" aria-label={props.label}>
					{props.view.sources.map((node) => (
						<div key={node.id}>
							<div
								className="absolute end-[calc(100%-112px)] flex -translate-y-1/2 flex-col items-end text-end"
								style={{ top: `${node.top + node.height / 2}%` }}
							>
								<span className="text-body-2-medium text-text-primary">{node.label}</span>
								<span className="text-caption-1-regular tabular-nums text-text-secondary">
									{node.caption}
								</span>
							</div>
							<div
								{...tooltip.bind(node.tip)}
								className={cx("absolute start-[118px] w-2.5 rounded-full", categoryFill(node.tone))}
								style={{ top: `${node.top}%`, height: `${node.height}%` }}
							/>
						</div>
					))}
					<svg
						viewBox="0 0 100 100"
						preserveAspectRatio="none"
						className="absolute inset-y-0 start-[128px] h-full w-[calc(100%-326px)] overflow-visible [&:has(path:hover)_path]:opacity-35 [&_path:hover]:opacity-100"
						aria-hidden
					>
						{props.view.links.map((link) => (
							<path
								key={link.id}
								d={link.path}
								{...tooltip.bind(link.tip)}
								className={cx(
									"cursor-pointer transition-opacity duration-150",
									categoryBand(link.tone),
								)}
							/>
						))}
					</svg>
					{props.view.targets.map((node) => (
						<div key={node.id}>
							<div
								{...tooltip.bind(node.tip)}
								className={cx("absolute end-[188px] w-2.5 rounded-full", categoryFill(node.tone))}
								style={{ top: `${node.top}%`, height: `${node.height}%` }}
							/>
							<div
								className="absolute end-0 flex w-[176px] -translate-y-1/2 flex-col"
								style={{ top: `${node.top + node.height / 2}%` }}
							>
								<span className="truncate text-body-2-medium text-text-primary">{node.label}</span>
								<span className="text-caption-1-regular tabular-nums text-text-secondary">
									{node.caption}
								</span>
							</div>
						</div>
					))}
				</div>
			</div>
			<ul className="flex flex-col gap-3 sm:hidden" aria-label={props.label}>
				{props.view.groups.map((group) => (
					<li key={group.id} className="rounded-2xl bg-background-primary-default p-3 shadow-card">
						<div className="flex items-center gap-2">
							<span className={cx("size-2.5 shrink-0 rounded-full", categoryFill(group.tone))} />
							<span className="min-w-0 flex-1 truncate text-body-medium text-text-primary">
								{group.label}
							</span>
							<span className="shrink-0 text-body-medium tabular-nums text-text-primary">
								{group.amountLabel}
							</span>
						</div>
						<ul className="mt-2 flex flex-col gap-1.5">
							{group.items.map((item) => (
								<li key={item.id} className="relative overflow-hidden rounded-lg px-2 py-1">
									<span
										className={cx(
											"absolute inset-y-0 start-0 rounded-lg",
											categoryTint(group.tone),
										)}
										style={{ width: `${item.widthPercent}%` }}
									/>
									<span className="relative flex justify-between gap-2 text-body-2-regular">
										<span className="truncate text-text-primary">{item.label}</span>
										<span className="shrink-0 whitespace-nowrap tabular-nums text-text-secondary">
											{item.amountLabel}
										</span>
									</span>
								</li>
							))}
						</ul>
					</li>
				))}
			</ul>
			<ChartTooltip placed={tooltip.placed} />
		</>
	)
}
