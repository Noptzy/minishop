import { RiPauseFill, RiPlayFill } from "@remixicon/react"
import { m } from "@web/libs/paraglide"
import { useLoginMedia } from "@web/routes/_public/auth/login/_hooks/use-login-media"
import type { ReactElement } from "react"

export function LoginMediaPanel(): ReactElement {
	const view = useLoginMedia()

	return (
		<aside className="relative hidden w-[49%] shrink-0 overflow-hidden rounded-[2rem] bg-accent-950 lg:block">
			<video
				ref={view.videoRef}
				src={view.media.video}
				poster={view.media.poster}
				muted
				loop
				playsInline
				preload="metadata"
				aria-hidden
				className="absolute inset-0 size-full object-cover"
			/>
			<img
				src={view.media.logo}
				alt={m.app_name()}
				width={140}
				height={36}
				className="absolute start-8 top-8 h-12 w-auto object-contain"
			/>
			<button
				type="button"
				onClick={view.toggle}
				aria-label={view.toggleLabel}
				aria-pressed={view.isPaused}
				className="absolute end-6 bottom-6 flex size-11 items-center justify-center rounded-full bg-background-primary-default/80 text-text-primary shadow-dropdown outline-none backdrop-blur-md transition-colors duration-150 hover:bg-background-primary-default focus-visible:ring-2 focus-visible:ring-border-focus-ring"
			>
				{view.isPaused && <RiPlayFill className="size-5" aria-hidden />}
				{!view.isPaused && <RiPauseFill className="size-5" aria-hidden />}
			</button>
		</aside>
	)
}
