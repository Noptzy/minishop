import { RiArrowLeftLine, RiArrowRightLine } from "@remixicon/react"
import { Button } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import { type ReactElement, useRef, useState } from "react"

type TProductCarouselProps = {
	children: ReactElement[]
	label: string
}

const SCROLL_STEP_RATIO = 0.85
const EDGE_TOLERANCE = 4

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
		<div className="flex flex-col gap-4">
			<div className="flex justify-end gap-2">
				<Button
					variant="secondary"
					size="small"
					iconOnly
					leadingIcon={RiArrowLeftLine}
					aria-label={m.store_carousel_previous()}
					disabled={!canGoBack}
					onClick={() => scrollByPage(-1)}
				/>
				<Button
					variant="secondary"
					size="small"
					iconOnly
					leadingIcon={RiArrowRightLine}
					aria-label={m.store_carousel_next()}
					disabled={!canGoForward}
					onClick={() => scrollByPage(1)}
				/>
			</div>
			<ul
				ref={track}
				onScroll={measure}
				aria-label={props.label}
				className="store-scroll-hidden -mx-4 flex scroll-px-4 snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:scroll-px-6 sm:px-6"
			>
				{props.children.map((child) => (
					<li key={child.key} className="w-52 shrink-0 snap-start sm:w-60">
						{child}
					</li>
				))}
			</ul>
		</div>
	)
}
