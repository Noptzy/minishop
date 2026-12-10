export const LENS = { zoom: 2.5, size: 160 } as const

export type TLensPoint = { x: number; y: number }
export type TLensBox = { width: number; height: number }

function clamp(value: number, max: number): number {
	return Math.min(max, Math.max(0, value))
}

export function lensVars(point: TLensPoint, box: TLensBox): Record<string, string> {
	const x = clamp(point.x, box.width)
	const y = clamp(point.y, box.height)

	return {
		"--lens-x": `${x}px`,
		"--lens-y": `${y}px`,
		"--lens-bg-width": `${box.width * LENS.zoom}px`,
		"--lens-bg-height": `${box.height * LENS.zoom}px`,
		"--lens-bg-x": `${LENS.size / 2 - x * LENS.zoom}px`,
		"--lens-bg-y": `${LENS.size / 2 - y * LENS.zoom}px`,
	}
}
