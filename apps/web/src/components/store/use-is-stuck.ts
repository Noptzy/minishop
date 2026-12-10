import { useSelector } from "@tanstack/react-store"
import { setStuck, stuckStore } from "@web/components/store/stuck-store"
import { type RefObject, useEffect, useRef } from "react"

export const STICKY_TOP_PX = 80

type TIsStuck = { sentinel: RefObject<HTMLDivElement | null>; isStuck: boolean }

export function useIsStuck(): TIsStuck {
	const sentinel = useRef<HTMLDivElement>(null)
	const isStuck = useSelector(stuckStore, (state) => state.isStuck)

	useEffect(() => {
		const element = sentinel.current
		if (element === null || typeof IntersectionObserver === "undefined") return
		const observer = new IntersectionObserver(
			([entry]) => setStuck(entry !== undefined && !entry.isIntersecting),
			{ rootMargin: `-${STICKY_TOP_PX}px 0px 0px 0px` },
		)
		observer.observe(element)
		return () => {
			observer.disconnect()
			setStuck(false)
		}
	}, [])

	return { sentinel, isStuck }
}
