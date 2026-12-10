import { RiPauseFill, RiPlayFill } from "@remixicon/react"
import { m } from "@web/libs/paraglide"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

type THeroControlsProps = {
	slideIds: string[]
	index: number
	isPlaying: boolean
	onSelect: (index: number) => void
	onToggle: () => void
}

export function HeroControls(props: THeroControlsProps): ReactElement {
	return (
		<div className="flex items-center gap-1">
			{props.slideIds.map((id, slide) => (
				<button
					key={id}
					type="button"
					aria-label={m.store_hero_slide({ number: slide + 1 })}
					aria-current={slide === props.index}
					onClick={() => props.onSelect(slide)}
					className="store-ring grid size-5 place-items-center rounded-full outline-none"
				>
					<span
						className={cx(
							"h-2 rounded-full transition-[width,background-color] duration-300 ease-out",
							slide === props.index ? "w-6 bg-text-white" : "w-2 bg-text-white/50",
						)}
					/>
				</button>
			))}
			<button
				type="button"
				aria-label={props.isPlaying ? m.store_hero_pause() : m.store_hero_play()}
				onClick={props.onToggle}
				className="store-press store-ring ms-1 grid size-8 place-items-center rounded-full text-text-white outline-none hover:bg-text-white/15"
			>
				{props.isPlaying ? (
					<RiPauseFill className="size-5" aria-hidden />
				) : (
					<RiPlayFill className="size-5" aria-hidden />
				)}
			</button>
		</div>
	)
}
