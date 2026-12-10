const POLL_MS = 100
const DEFAULT_TIMEOUT_MS = 4000

export function waitForElement(
	selector: string,
	timeoutMs: number = DEFAULT_TIMEOUT_MS,
	root: ParentNode = document,
): Promise<boolean> {
	return new Promise((resolve) => {
		const startedAt = Date.now()

		const check = () => {
			if (root.querySelector(selector) !== null) return resolve(true)
			if (Date.now() - startedAt >= timeoutMs) return resolve(false)
			setTimeout(check, POLL_MS)
		}

		check()
	})
}
