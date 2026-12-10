import type { TFlowLayout } from "@web/components/ui/charts/flow-geometry"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

export const FLOW_SIZE = { width: 480, height: 240, nodeWidth: 10, gap: 10 } as const

type TFlowChartProps = {
	layout: TFlowLayout
	label: string
	linkTitle: (sourceId: string, targetId: string, value: number) => string
	nodeTitle: (label: string, value: number) => string
}

const SOURCE_FILL = [
	"fill-accent-600",
	"fill-accent-400",
	"fill-accent-300",
	"fill-neutral-500",
	"fill-neutral-400",
] as const
const RIBBON_FILL = [
	"fill-accent-600/25",
	"fill-accent-400/25",
	"fill-accent-300/30",
	"fill-neutral-500/20",
	"fill-neutral-400/20",
] as const

function pick<T>(items: readonly T[], index: number): T {
	return items[index % items.length] as T
}

const LABEL_GAP = 8
const LABEL_RESERVE = 150

export function FlowChart(props: TFlowChartProps): ReactElement {
	const sourceIndex = new Map(props.layout.sources.map((node) => [node.id, node.index]))

	return (
		<svg
			role="img"
			aria-label={props.label}
			viewBox={`${-LABEL_RESERVE} -4 ${FLOW_SIZE.width + LABEL_RESERVE * 2} ${FLOW_SIZE.height + 8}`}
			className="h-auto w-full"
		>
			{props.layout.links.map((link) => (
				<path
					key={`${link.sourceId}-${link.targetId}`}
					d={link.path}
					className={pick(RIBBON_FILL, sourceIndex.get(link.sourceId) ?? 0)}
				>
					<title>{props.linkTitle(link.sourceId, link.targetId, link.value)}</title>
				</path>
			))}
			{props.layout.sources.map((node) => (
				<g key={node.id}>
					<rect
						x={node.x}
						y={node.y}
						width={node.width}
						height={node.height}
						rx={2}
						className={pick(SOURCE_FILL, node.index)}
					>
						<title>{props.nodeTitle(node.label, node.value)}</title>
					</rect>
					<text
						x={node.x - LABEL_GAP}
						y={node.y + node.height / 2}
						textAnchor="end"
						dominantBaseline="middle"
						className="fill-text-secondary text-caption-1-medium"
					>
						{node.label}
					</text>
				</g>
			))}
			{props.layout.targets.map((node) => (
				<g key={node.id}>
					<rect
						x={node.x}
						y={node.y}
						width={node.width}
						height={node.height}
						rx={2}
						className={cx("fill-neutral-500")}
					>
						<title>{props.nodeTitle(node.label, node.value)}</title>
					</rect>
					<text
						x={node.x + node.width + LABEL_GAP}
						y={node.y + node.height / 2}
						dominantBaseline="middle"
						className="fill-text-secondary text-caption-1-medium"
					>
						{node.label}
					</text>
				</g>
			))}
		</svg>
	)
}
