import { Link } from "@tanstack/react-router"
import { m } from "@web/libs/paraglide"
import { HeroControls } from "@web/routes/_store/_components/home/hero-controls"
import { HeroSlide } from "@web/routes/_store/_components/home/hero-slide"
import { isBannerSlide, type THeroSlide } from "@web/routes/_store/_hooks/to-home"
import { useHeroCarousel } from "@web/routes/_store/_hooks/use-hero-carousel"
import { cx } from "@web/utils/cx"
import { AnimatePresence } from "motion/react"
import type { ReactElement } from "react"

type THomeHeroProps = {
	slides: THeroSlide[]
}

export function HomeHero(props: THomeHeroProps): ReactElement {
	const view = useHeroCarousel(props.slides.length)
	const active = props.slides[view.index]
	const isBanner = active !== undefined && isBannerSlide(active)

	return (
		<section
			aria-roledescription="carousel"
			aria-label={m.store_hero_carousel()}
			onPointerEnter={view.hold}
			onPointerLeave={view.release}
			onFocus={view.hold}
			onBlur={view.release}
			className="mx-auto max-w-7xl px-4 pt-3 sm:px-6"
		>
			<h1 className="sr-only">{m.store_hero_title()}</h1>
			<div className="relative isolate h-[28rem] overflow-hidden rounded-[2rem] bg-accent-950 sm:h-[32rem] lg:h-[38rem]">
				<AnimatePresence initial={false} custom={view.direction}>
					{active && (
						<HeroSlide
							key={active.id}
							slide={active}
							direction={view.direction}
							isLead={view.index === 0}
							isPlaying={view.isPlaying}
						/>
					)}
				</AnimatePresence>
				<div
					className={cx(
						"absolute bottom-6 start-6 z-10 flex flex-wrap items-center gap-x-4 gap-y-2 sm:bottom-10 sm:start-10",
						!isBanner && "md:start-auto md:end-10 md:justify-end",
					)}
				>
					{active && (
						<Link
							key={active.id}
							to="/produk"
							search={{ page: 1, q: "", category: active.slug, sort: "createdAt:desc" }}
							className="store-fade-in store-press store-ring inline-flex h-12 items-center rounded-full bg-accent-950/70 px-6 text-body-semibold text-text-white outline-none backdrop-blur hover:bg-accent-950/85"
						>
							{m.store_hero_see_all()}
						</Link>
					)}
					<HeroControls
						slideIds={props.slides.map((slide) => slide.id)}
						index={view.index}
						isPlaying={view.isPlaying}
						onSelect={view.goTo}
						onToggle={view.toggle}
					/>
				</div>
			</div>
		</section>
	)
}
