import { useSelector } from "@tanstack/react-store"
import { m } from "@web/libs/paraglide"
import {
	loginMediaStore,
	setLoginMediaPaused,
} from "@web/routes/_public/auth/login/_stores/login-media-store"
import { useEffect, useRef } from "react"

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)"

export const LOGIN_MEDIA = {
	video: "/store/hero/promo.mp4",
	poster: "/store/hero/promo.webp",
	logo: "/brand/logo-dark.webp",
} as const

export function prefersReducedMotion(): boolean {
	return typeof window.matchMedia === "function" && window.matchMedia(REDUCED_MOTION).matches
}

export function useLoginMedia() {
	const videoRef = useRef<HTMLVideoElement>(null)
	const isPaused = useSelector(loginMediaStore, (state) => state.isPaused)

	useEffect(() => {
		setLoginMediaPaused(prefersReducedMotion())
	}, [])

	useEffect(() => {
		const video = videoRef.current
		if (video === null) return
		if (isPaused) {
			video.pause()
			return
		}
		void video.play().catch(() => setLoginMediaPaused(true))
	}, [isPaused])

	return {
		videoRef,
		isPaused,
		media: LOGIN_MEDIA,
		toggleLabel: isPaused ? m.login_media_play() : m.login_media_pause(),
		toggle: () => setLoginMediaPaused(!isPaused),
	}
}
