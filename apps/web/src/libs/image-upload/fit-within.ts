export type TImageSize = { width: number; height: number }

export function fitWithin(size: TImageSize, maxEdge: number): TImageSize {
	const longestEdge = Math.max(size.width, size.height)
	if (longestEdge <= maxEdge) return size

	const scale = maxEdge / longestEdge
	return {
		width: Math.max(1, Math.round(size.width * scale)),
		height: Math.max(1, Math.round(size.height * scale)),
	}
}
