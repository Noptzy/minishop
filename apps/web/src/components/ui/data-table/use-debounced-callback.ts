import { useCallback, useEffect, useRef } from "react"

export function useDebouncedCallback<TArgs extends unknown[]>(
	callback: (...args: TArgs) => void,
	delayMs: number,
): (...args: TArgs) => void {
	const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
	const latestCallback = useRef(callback)
	latestCallback.current = callback

	useEffect(() => () => clearTimeout(timer.current), [])

	return useCallback(
		(...args: TArgs) => {
			clearTimeout(timer.current)
			timer.current = setTimeout(() => latestCallback.current(...args), delayMs)
		},
		[delayMs],
	)
}
