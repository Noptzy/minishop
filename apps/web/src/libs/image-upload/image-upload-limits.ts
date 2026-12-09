export const IMAGE_UPLOAD_LIMIT = {
	sourceMaxBytes: 25 * 1024 * 1024,
	outputMaxBytes: 5 * 1024 * 1024,
	maxEdge: 1600,
	minEdge: 200,
	quality: 0.82,
	concurrency: 2,
	timeoutMs: 60_000,
	retryDelaysMs: [500, 1500, 3500],
} as const

export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"]

export const OUTPUT_IMAGE_TYPE = "image/webp"
