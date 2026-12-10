export const TOAST_TONE = {
	success: "success",
	error: "error",
	info: "information",
	neutral: "neutral",
} as const

export type TToastTone = (typeof TOAST_TONE)[keyof typeof TOAST_TONE]
