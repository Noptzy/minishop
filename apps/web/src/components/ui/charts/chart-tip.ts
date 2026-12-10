export type TChartTip = { title: string; value: string }

export type TTipPoint = { x: number; y: number }
export type TTipViewport = { width: number; height: number }

export type TPlacedTip = TChartTip & { left: number; top: number; flipX: boolean; flipY: boolean }

export const TIP_MAX_WIDTH = 240
const POINTER_GAP = 14
const FLIP_MARGIN_Y = 96

export function placeTip(tip: TChartTip, point: TTipPoint, viewport: TTipViewport): TPlacedTip {
	const flipX = point.x > viewport.width - TIP_MAX_WIDTH
	const flipY = point.y > viewport.height - FLIP_MARGIN_Y

	return {
		...tip,
		flipX,
		flipY,
		left: flipX ? Math.max(point.x - POINTER_GAP, TIP_MAX_WIDTH) : point.x + POINTER_GAP,
		top: flipY ? Math.max(point.y - POINTER_GAP, FLIP_MARGIN_Y) : point.y + POINTER_GAP,
	}
}
