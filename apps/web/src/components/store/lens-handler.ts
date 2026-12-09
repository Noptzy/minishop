import { lensVars } from "@web/components/store/lens-geometry"
import type { PointerEvent } from "react"

export function moveLens(event: PointerEvent<HTMLElement>): void {
	if (event.pointerType !== "mouse") return

	const element = event.currentTarget
	const rect = element.getBoundingClientRect()
	const vars = lensVars(
		{ x: event.clientX - rect.left, y: event.clientY - rect.top },
		{ width: rect.width, height: rect.height },
	)

	for (const [name, value] of Object.entries(vars)) element.style.setProperty(name, value)
}
