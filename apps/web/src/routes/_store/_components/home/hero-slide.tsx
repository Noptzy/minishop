import { Link } from "@tanstack/react-router"
import { HeroMedia } from "@web/routes/_store/_components/home/hero-media"
import { isBannerSlide, type THeroSlide } from "@web/routes/_store/_hooks/to-home"
import type { TSlideDirection } from "@web/routes/_store/_stores/hero-store"
import { cx } from "@web/utils/cx"
import { motion } from "motion/react"
import type { ReactElement } from "react"

type THeroSlideProps = {
	slide: THeroSlide
	direction: TSlideDirection
	isLead: boolean
	isPlaying: boolean
}

const EASE = [0.4, 0, 0.2, 1] as const
const SLIDE_SHIFT = 56

const slideVariants = {
	enter: (direction: TSlideDirection) => ({ x: direction * SLIDE_SHIFT, opacity: 0, scale: 1.03 }),
	center: { x: 0, opacity: 1, scale: 1 },
	exit: (direction: TSlideDirection) => ({ x: direction * -SLIDE_SHIFT, opacity: 0, scale: 0.97 }),
}

const tilesVariants = {
	hidden: {},
	visible: { transition: { staggerChildren: 0.07, delayChildren: 0.25 } },
}

const tileVariants = {
	hidden: { opacity: 0, y: 24, scale: 0.94 },
	visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5, ease: EASE } },
}

export function HeroSlide(props: THeroSlideProps): ReactElement {
	const { slide } = props
	const isBanner = isBannerSlide(slide)

	return (
		<motion.div
			role="group"
			aria-roledescription="slide"
			aria-label={slide.name}
			custom={props.direction}
			variants={slideVariants}
			initial="enter"
			animate="center"
			exit="exit"
			transition={{ duration: 0.6, ease: EASE }}
			className="absolute inset-0 isolate"
		>
			<HeroMedia slide={slide} isLead={props.isLead} canPlayVideo={props.isPlaying} />
			<div
				aria-hidden
				className={cx(
					"absolute inset-0 -z-10",
					isBanner
						? "bg-linear-to-t from-accent-950/55 via-transparent to-transparent"
						: "bg-linear-to-t from-accent-950/90 via-accent-950/30 to-accent-950/10",
				)}
			/>
			<motion.div
				initial={{ opacity: 0, y: -12 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.5, ease: EASE, delay: 0.15 }}
				className={cx(
					"absolute start-6 top-6 flex flex-col text-text-white sm:start-10 sm:top-10",
					!isBanner && "md:start-auto md:end-10 md:items-end md:text-end",
				)}
			>
				<span className="text-body-semibold">{slide.name}</span>
				<span className="text-caption-1-medium text-accent-100">{slide.countLabel}</span>
			</motion.div>
			<motion.p
				initial={{ opacity: 0, y: 28, filter: "blur(8px)" }}
				animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
				transition={{ duration: 0.6, ease: EASE, delay: 0.1 }}
				className={cx(
					"absolute end-6 bottom-32 start-6 text-[clamp(3rem,9vw,6.5rem)] font-semibold leading-none tracking-tighter text-text-white sm:end-10 sm:bottom-24 sm:start-10",
					!isBanner && "md:start-auto md:end-10 md:text-end md:text-[clamp(3rem,6vw,6.5rem)]",
				)}
			>
				{slide.name}
			</motion.p>
			{!isBanner && slide.cards.length >= 2 && (
				<motion.ul
					variants={tilesVariants}
					initial="hidden"
					animate="visible"
					className="absolute inset-y-6 start-6 hidden w-[34%] grid-cols-2 grid-rows-2 gap-3 md:grid"
				>
					{slide.cards.map((card) => (
						<motion.li
							key={card.id}
							variants={tileVariants}
							whileHover={{ y: -4 }}
							transition={{ type: "spring", stiffness: 400, damping: 30 }}
							className="min-h-0 last:odd:col-span-2"
						>
							<Link
								to="/produk/$productId"
								params={{ productId: card.id }}
								aria-label={card.name}
								className="store-press store-ring group relative block size-full overflow-hidden rounded-3xl bg-background-primary-default outline-none"
							>
								{card.imageUrl && (
									<img
										src={card.imageUrl}
										alt=""
										width={320}
										height={320}
										loading="lazy"
										className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
									/>
								)}
								<span className="absolute start-2.5 top-2.5 rounded-full bg-accent-950/60 px-2.5 py-1 text-caption-1-medium tabular-nums text-text-white backdrop-blur-sm">
									{card.priceLabel}
								</span>
							</Link>
						</motion.li>
					))}
				</motion.ul>
			)}
		</motion.div>
	)
}
