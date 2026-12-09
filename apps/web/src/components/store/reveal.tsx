import { motion } from "motion/react"
import type { ReactElement, ReactNode } from "react"

type TRevealProps = {
	children: ReactNode
	delay?: number
	className?: string
}

const EASE = [0.22, 1, 0.36, 1] as const
const REVEAL_DURATION = 0.6
const REVEAL_OFFSET = 24
const VIEW_AMOUNT = 0.15

const variants = {
	hidden: { opacity: 0, y: REVEAL_OFFSET },
	visible: (delay: number) => ({
		opacity: 1,
		y: 0,
		transition: { duration: REVEAL_DURATION, ease: EASE, delay },
	}),
}

export function Reveal(props: TRevealProps): ReactElement {
	return (
		<motion.div
			className={props.className}
			variants={variants}
			custom={props.delay ?? 0}
			initial="hidden"
			whileInView="visible"
			viewport={{ once: true, amount: VIEW_AMOUNT }}
		>
			{props.children}
		</motion.div>
	)
}
