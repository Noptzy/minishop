import { createAbortError } from "@web/libs/image-upload/abort-error"

export function wait(milliseconds: number, signal: AbortSignal): Promise<void> {
	return new Promise((resolve, reject) => {
		if (signal.aborted) {
			reject(createAbortError())
			return
		}
		const onAbort = () => {
			clearTimeout(timer)
			reject(createAbortError())
		}
		const timer = setTimeout(() => {
			signal.removeEventListener("abort", onAbort)
			resolve()
		}, milliseconds)
		signal.addEventListener("abort", onAbort, { once: true })
	})
}
