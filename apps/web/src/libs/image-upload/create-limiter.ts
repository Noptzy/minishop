export type TLimiter = <TResult>(task: () => Promise<TResult>) => Promise<TResult>

export function createLimiter(limit: number): TLimiter {
	let active = 0
	const waiting: Array<() => void> = []

	const release = () => {
		const next = waiting.shift()
		if (next === undefined) active -= 1
		else next()
	}

	return async (task) => {
		if (active >= limit) await new Promise<void>((resolve) => waiting.push(resolve))
		else active += 1

		try {
			return await task()
		} finally {
			release()
		}
	}
}
