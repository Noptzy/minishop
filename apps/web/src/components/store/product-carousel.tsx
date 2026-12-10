import { RiArrowLeftSLine, RiArrowRightSLine } from "@remixicon/react"
import { m } from "@web/libs/paraglide"
import { type ReactElement, useRef, useState } from "react"

type TProductCarouselProps = {
	children: ReactElement[]
	label: string
}

const SCROLL_STEP_RATIO = 0.85
const EDGE_TOLERANCE = 4

const ARROW =
	"store-press store-ring absolute top-28 z-10 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-background-primary-default text-text-primary opacity-0 shadow-md outline-none ring-1 ring-inset ring-separator-border transition-opacity duration-150 hover:bg-background-secondary-hover focus-visible:opacity-100 group-hover/carousel:opacity-100 [@media(hover:none)]:opacity-100"

export function ProductCarousel(props: TProductCarouselProps): ReactElement {
	const track = useRef<HTMLUListElement>(null)
	const [canGoBack, setCanGoBack] = useState(false)
	const [canGoForward, setCanGoForward] = useState(true)

	const measure = () => {
		const element = track.current
		if (element === null) return
		setCanGoBack(element.scrollLeft > EDGE_TOLERANCE)
		setCanGoForward(element.scrollLeft < element.scrollWidth - element.clientWidth - EDGE_TOLERANCE)
	}

	const scrollByPage = (direction: 1 | -1) => {
		const element = track.current
		if (element === null) return
		element.scrollBy({
			left: direction * element.clientWidth * SCROLL_STEP_RATIO,
			behavior: "smooth",
		})
	}

	return (
		<div className="group/carousel relative">
			{canGoBack && (
				<button
					type="button"
					aria-label={m.store_carousel_previous()}
					onClick={() => scrollByPage(-1)}
					className={`${ARROW} start-0 -translate-x-1/3`}
				>
					<RiArrowLeftSLine className="size-6" aria-hidden />
				</button>
			)}
			{canGoForward && (
				<button
					type="button"
					aria-label={m.store_carousel_next()}
					onClick={() => scrollByPage(1)}
					className={`${ARROW} end-0 translate-x-1/3`}
				>
					<RiArrowRightSLine className="size-6" aria-hidden />
				</button>
			)}
			<ul
				ref={track}
				onScroll={measure}
				aria-label={props.label}
				className="store-scroll-hidden -mx-4 flex scroll-px-4 snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:scroll-px-6 sm:px-6"
			>
				{props.children.map((child) => (
					<li key={child.key} className="w-44 shrink-0 snap-start sm:w-48 lg:w-[11.5rem]">
						{child}
					</li>
				))}
			</ul>
		</div>
	)
}
