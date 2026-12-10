import { RiMoonFill, RiSunFill } from "@remixicon/react"
import { useThemeIconButton } from "@web/components/ui/use-theme-icon-button"
import { cx } from "@web/utils/cx"
import { AnimatePresence, MotionConfig, motion } from "motion/react"
import type { ReactElement } from "react"

type TThemeIconButtonProps = {
	className?: string
}

export function ThemeIconButton(props: TThemeIconButtonProps): ReactElement {
	const view = useThemeIconButton()
	const Icon = view.isDark ? RiSunFill : RiMoonFill

	return (
		<button
			type="button"
			aria-label={view.label}
			aria-pressed={view.isDark}
			title={view.label}
			onClick={view.toggle}
			className={cx(
				"store-press store-ring grid size-10 shrink-0 cursor-pointer place-items-center rounded-full bg-background-primary-default text-text-primary shadow-sm outline-none ring-1 ring-inset ring-separator-border hover:bg-background-secondary-hover",
				props.className,
			)}
		>
			<MotionConfig reducedMotion="user">
				<AnimatePresence mode="wait" initial={false}>
					<motion.span
						key={view.theme}
						initial={{ rotate: -90, scale: 0.5, opacity: 0 }}
						animate={{ rotate: 0, scale: 1, opacity: 1 }}
						exit={{ rotate: 90, scale: 0.5, opacity: 0 }}
						transition={{ duration: 0.18, ease: [0.4, 0, 0.2, 1] }}
						className="grid place-items-center"
					>
						<Icon className="size-5" aria-hidden />
					</motion.span>
				</AnimatePresence>
			</MotionConfig>
		</button>
	)
}
