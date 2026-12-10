export type TFlowNodeInput = { id: string; label: string }
export type TFlowLinkInput = { sourceId: string; targetId: string; value: number }

export type TFlowInput = {
	sources: TFlowNodeInput[]
	targets: TFlowNodeInput[]
	links: TFlowLinkInput[]
}

export type TFlowOptions = { width: number; height: number; nodeWidth: number; gap: number }

export type TFlowNode = {
	id: string
	label: string
	value: number
	x: number
	y: number
	height: number
	width: number
	index: number
}

export type TFlowLink = { sourceId: string; targetId: string; value: number; path: string }

export type TFlowLayout = { sources: TFlowNode[]; targets: TFlowNode[]; links: TFlowLink[] }

function sumLinks(links: TFlowLinkInput[], pick: "sourceId" | "targetId", id: string): number {
	return links.filter((link) => link[pick] === id).reduce((sum, link) => sum + link.value, 0)
}

function placeNodes(
	nodes: TFlowNodeInput[],
	values: Map<string, number>,
	x: number,
	options: TFlowOptions,
	scale: number,
): TFlowNode[] {
	const span =
		nodes.reduce((sum, node) => sum + (values.get(node.id) ?? 0) * scale, 0) +
		Math.max(0, nodes.length - 1) * options.gap
	let cursor = Math.max(0, (options.height - span) / 2)
	return nodes.map((node, index) => {
		const value = values.get(node.id) ?? 0
		const height = value * scale
		const placed = { ...node, value, x, y: cursor, height, width: options.nodeWidth, index }
		cursor += height + options.gap
		return placed
	})
}

function ribbon(x0: number, ys: [number, number], x1: number, yt: [number, number]): string {
	const middle = (x0 + x1) / 2
	return [
		`M${x0} ${ys[0]}`,
		`C${middle} ${ys[0]} ${middle} ${yt[0]} ${x1} ${yt[0]}`,
		`L${x1} ${yt[1]}`,
		`C${middle} ${yt[1]} ${middle} ${ys[1]} ${x0} ${ys[1]}`,
		"Z",
	].join(" ")
}

export function layoutFlow(input: TFlowInput, options: TFlowOptions): TFlowLayout {
	const links = input.links.filter((link) => link.value > 0)
	const total = links.reduce((sum, link) => sum + link.value, 0)
	if (total === 0) return { sources: [], targets: [], links: [] }

	const sourceValues = new Map(
		input.sources.map((node) => [node.id, sumLinks(links, "sourceId", node.id)]),
	)
	const targetValues = new Map(
		input.targets.map((node) => [node.id, sumLinks(links, "targetId", node.id)]),
	)
	const sources = input.sources.filter((node) => (sourceValues.get(node.id) ?? 0) > 0)
	const targets = input.targets.filter((node) => (targetValues.get(node.id) ?? 0) > 0)
	const tallest = Math.max(sources.length, targets.length)
	const usable = options.height - Math.max(0, tallest - 1) * options.gap
	const scale = usable / total

	const placedSources = placeNodes(sources, sourceValues, 0, options, scale)
	const placedTargets = placeNodes(
		targets,
		targetValues,
		options.width - options.nodeWidth,
		options,
		scale,
	)
	const sourceOffsets = new Map(placedSources.map((node) => [node.id, node.y]))
	const targetOffsets = new Map(placedTargets.map((node) => [node.id, node.y]))
	const sourceOrder = new Map(placedSources.map((node) => [node.id, node.index]))
	const targetOrder = new Map(placedTargets.map((node) => [node.id, node.index]))
	const ordered = [...links].sort(
		(a, b) =>
			(sourceOrder.get(a.sourceId) ?? 0) - (sourceOrder.get(b.sourceId) ?? 0) ||
			(targetOrder.get(a.targetId) ?? 0) - (targetOrder.get(b.targetId) ?? 0),
	)
	const targetX = options.width - options.nodeWidth

	const resultLinks = ordered.map((link): TFlowLink => {
		const thickness = link.value * scale
		const sourceTop = sourceOffsets.get(link.sourceId) ?? 0
		const targetTop = targetOffsets.get(link.targetId) ?? 0
		sourceOffsets.set(link.sourceId, sourceTop + thickness)
		targetOffsets.set(link.targetId, targetTop + thickness)

		return {
			...link,
			path: ribbon(options.nodeWidth, [sourceTop, sourceTop + thickness], targetX, [
				targetTop,
				targetTop + thickness,
			]),
		}
	})

	return { sources: placedSources, targets: placedTargets, links: resultLinks }
}
