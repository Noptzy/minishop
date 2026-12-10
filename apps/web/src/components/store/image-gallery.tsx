import { RiArrowLeftSLine, RiArrowRightSLine, RiImageLine } from "@remixicon/react"
import { Button } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import { cx } from "@web/utils/cx"
import { type ReactElement, useRef, useState } from "react"

type TImageGalleryProps = {
	images: string[]
	name: string
}

function prefersReducedMotion(): boolean {
	return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

export function ImageGallery(props: TImageGalleryProps): ReactElement {
	const track = useRef<HTMLDivElement>(null)
	const [index, setIndex] = useState(0)
	const lastIndex = props.images.length - 1

	const goTo = (target: number) => {
		const element = track.current
		if (element === null) return
		const next = Math.min(lastIndex, Math.max(0, target))
		element.scrollTo({
			left: next * element.clientWidth,
			behavior: prefersReducedMotion() ? "auto" : "smooth",
		})
		setIndex(next)
	}

	const sync = () => {
		const element = track.current
		if (element === null || element.clientWidth === 0) return
		setIndex(Math.round(element.scrollLeft / element.clientWidth))
	}

	if (props.images.length === 0) {
		return (
			<div className="flex aspect-square items-center justify-center rounded-[2rem] bg-background-secondary-default">
				<RiImageLine className="size-12 text-foreground-icon-tertiary" aria-hidden />
			</div>
		)
	}

	return (
		<div className="flex flex-col gap-3 lg:flex-row-reverse lg:items-start lg:gap-4">
			<div className="group/gallery relative min-w-0 flex-1 overflow-hidden rounded-[2rem] bg-background-secondary-default">
				<div
					ref={track}
					onScroll={sync}
					className="store-scroll-hidden flex snap-x snap-mandatory overflow-x-auto"
				>
					{props.images.map((src, position) => (
						<img
							key={src}
							src={src}
							alt={m.store_gallery_image({
								name: props.name,
								position: position + 1,
								total: props.images.length,
							})}
							width={800}
							height={800}
							loading={position === 0 ? "eager" : "lazy"}
							className="aspect-square w-full shrink-0 snap-center object-cover"
						/>
					))}
				</div>
				{lastIndex > 0 && (
					<>
						<Button
							variant="secondary"
							size="small"
							iconOnly
							leadingIcon={RiArrowLeftSLine}
							aria-label={m.store_gallery_previous()}
							disabled={index === 0}
							onClick={() => goTo(index - 1)}
							className="absolute start-3 top-1/2 -translate-y-1/2 rounded-full opacity-0 transition-opacity duration-150 focus-visible:opacity-100 group-hover/gallery:opacity-100 [@media(hover:none)]:opacity-100"
						/>
						<Button
							variant="secondary"
							size="small"
							iconOnly
							leadingIcon={RiArrowRightSLine}
							aria-label={m.store_gallery_next()}
							disabled={index === lastIndex}
							onClick={() => goTo(index + 1)}
							className="absolute end-3 top-1/2 -translate-y-1/2 rounded-full opacity-0 transition-opacity duration-150 focus-visible:opacity-100 group-hover/gallery:opacity-100 [@media(hover:none)]:opacity-100"
						/>
						<span className="absolute bottom-3 end-3 rounded-full bg-background-primary-default px-3 py-1 text-caption-1-medium tabular-nums text-text-primary">
							{index + 1} / {props.images.length}
						</span>
					</>
				)}
			</div>
			{lastIndex > 0 && (
				<ul
					className="flex gap-2 overflow-x-auto p-1 lg:flex-col lg:overflow-visible"
					aria-label={m.store_gallery_thumbnails()}
				>
					{props.images.map((src, position) => (
						<li key={src} className="shrink-0">
							<button
								type="button"
								onClick={() => goTo(position)}
								aria-label={m.store_gallery_show({ position: position + 1 })}
								aria-current={position === index}
								className={cx(
									"store-press store-ring block size-14 overflow-hidden rounded-xl border-2 outline-none",
									position === index && "border-text-primary",
									position !== index && "border-transparent opacity-70 hover:opacity-100",
								)}
							>
								<img
									src={src}
									alt=""
									width={64}
									height={64}
									loading="lazy"
									className="size-full object-cover"
								/>
							</button>
						</li>
					))}
				</ul>
			)}
		</div>
	)
}
