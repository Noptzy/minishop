import { layoutFlow } from "@web/components/ui/charts/flow-geometry"
import { describe, expect, it } from "vitest"

const options = { width: 600, height: 200, nodeWidth: 10, gap: 10 }
const node = (id: string) => ({ id, label: id.toUpperCase() })

describe("layoutFlow", () => {
	const input = {
		sources: [node("a"), node("b")],
		targets: [node("x"), node("y"), node("z")],
		links: [
			{ sourceId: "a", targetId: "x", value: 30 },
			{ sourceId: "a", targetId: "y", value: 10 },
			{ sourceId: "b", targetId: "z", value: 60 },
		],
	}

	it("sizes every node by the value that flows through it", () => {
		const layout = layoutFlow(input, options)
		const scale = (200 - 2 * 10) / 100

		expect(layout.sources.map((item) => item.height)).toEqual([40 * scale, 60 * scale])
		expect(layout.targets.map((item) => item.value)).toEqual([30, 10, 60])
	})

	it("keeps both columns the same total, so nothing appears or disappears", () => {
		const layout = layoutFlow(input, options)
		const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)

		expect(sum(layout.sources.map((item) => item.value))).toBe(
			sum(layout.targets.map((item) => item.value)),
		)
	})

	it("stacks nodes top to bottom with the gap between them and never past the height", () => {
		const layout = layoutFlow(input, options)
		const [first, second] = layout.sources

		expect(first?.y).toBeGreaterThanOrEqual(0)
		expect(second?.y).toBeCloseTo((first?.y ?? 0) + (first?.height ?? 0) + 10, 6)
		const last = layout.targets[2]
		expect((last?.y ?? 0) + (last?.height ?? 0)).toBeLessThanOrEqual(200 + 0.0001)
	})

	it("centres the shorter column so both sides share the same middle", () => {
		const layout = layoutFlow(input, options)
		const span = (nodes: typeof layout.sources) =>
			(nodes.at(-1)?.y ?? 0) + (nodes.at(-1)?.height ?? 0) - (nodes[0]?.y ?? 0)
		const middle = (nodes: typeof layout.sources) => (nodes[0]?.y ?? 0) + span(nodes) / 2

		expect(middle(layout.sources)).toBeCloseTo(100, 6)
		expect(middle(layout.targets)).toBeCloseTo(100, 6)
	})

	it("puts sources on the left edge and targets on the right edge", () => {
		const layout = layoutFlow(input, options)

		expect(layout.sources.every((item) => item.x === 0)).toBe(true)
		expect(layout.targets.every((item) => item.x === 590)).toBe(true)
	})

	it("draws one closed ribbon per link from the source edge to the target edge", () => {
		const layout = layoutFlow(input, options)

		expect(layout.links).toHaveLength(3)
		for (const link of layout.links) {
			expect(link.path.startsWith("M10 ")).toBe(true)
			expect(link.path).toContain("590")
			expect(link.path.endsWith("Z")).toBe(true)
		}
	})

	it("makes thicker ribbons for bigger flows", () => {
		const layout = layoutFlow(input, options)
		const thickness = (path: string) => {
			const start = Number(/^M10 ([\d.]+)/.exec(path)?.[1])
			const end = Number(/ 10 ([\d.]+) Z$/.exec(path)?.[1])
			return end - start
		}
		const scale = (200 - 2 * 10) / 100

		for (const link of layout.links) {
			expect(thickness(link.path)).toBeCloseTo(link.value * scale)
		}
	})

	it("returns an empty layout when nothing flows", () => {
		expect(layoutFlow({ ...input, links: [] }, options)).toEqual({
			sources: [],
			targets: [],
			links: [],
		})
	})

	it("ignores zero and negative flows and drops nodes that end up with nothing", () => {
		const layout = layoutFlow(
			{
				...input,
				links: [
					{ sourceId: "a", targetId: "x", value: 10 },
					{ sourceId: "b", targetId: "z", value: 0 },
					{ sourceId: "b", targetId: "y", value: -5 },
				],
			},
			options,
		)

		expect(layout.links).toHaveLength(1)
		expect(layout.sources.map((item) => item.id)).toEqual(["a"])
		expect(layout.targets.map((item) => item.id)).toEqual(["x"])
	})

	it("works for a single flow", () => {
		const layout = layoutFlow(
			{
				sources: [node("a")],
				targets: [node("x")],
				links: [{ sourceId: "a", targetId: "x", value: 7 }],
			},
			options,
		)

		expect(layout.sources[0]?.height).toBe(200)
		expect(layout.targets[0]?.height).toBe(200)
	})
})
