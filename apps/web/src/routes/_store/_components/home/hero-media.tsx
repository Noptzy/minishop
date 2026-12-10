import type { THeroSlide } from "@web/routes/_store/_hooks/to-home"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

type THeroMediaProps = {
	slide: THeroSlide
	isLead: boolean
	canPlayVideo: boolean
}

const MEDIA_CLASS = "absolute inset-0 -z-20 size-full object-cover"

export function HeroMedia(props: THeroMediaProps): ReactElement | null {
	const { media, fallbackImageUrl } = props.slide
	const still = media?.imageUrl ?? media?.posterUrl ?? fallbackImageUrl

	if (media?.videoUrl && props.canPlayVideo) {
		return (
			<video
				src={media.videoUrl}
				poster={media.posterUrl}
				autoPlay
				muted
				loop
				playsInline
				aria-hidden
				className={MEDIA_CLASS}
			/>
		)
	}

	if (still === undefined) return null

	return (
		<img
			src={still}
			alt=""
			aria-hidden
			width={1774}
			height={887}
			loading={props.isLead ? "eager" : "lazy"}
			className={cx(MEDIA_CLASS, media?.imageUrl && "object-right")}
		/>
	)
}
