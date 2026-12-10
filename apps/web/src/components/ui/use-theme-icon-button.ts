import {
	applyThemeWithTransition,
	useThemeMode,
} from "@web/components/ui/application/theme/theme-toggle"
import { m } from "@web/libs/paraglide"
import type { MouseEvent } from "react"

export function useThemeIconButton() {
	const theme = useThemeMode()
	const isDark = theme === "dark"

	return {
		theme,
		isDark,
		label: isDark ? m.theme_use_light() : m.theme_use_dark(),
		toggle: (event: MouseEvent<HTMLElement>) => {
			const isKeyboardClick = event.clientX === 0 && event.clientY === 0
			void applyThemeWithTransition(isDark ? "light" : "dark", {
				origin: isKeyboardClick ? null : { x: event.clientX, y: event.clientY },
				element: event.currentTarget,
			})
		},
	}
}
