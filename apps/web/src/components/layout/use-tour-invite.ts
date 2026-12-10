import { useRouter, useRouterState } from "@tanstack/react-router"
import { useSelector } from "@tanstack/react-store"
import { dismissTourInvite, tourInviteStore } from "@web/components/layout/tour-invite-store"
import { PERMISSIONS, useAuth } from "@web/libs/auth"
import { m } from "@web/libs/paraglide"
import { TOAST_TONE, useToast } from "@web/libs/toast"
import { findTour, startTour } from "@web/libs/tour"

const DASHBOARD_TOUR_ID = "dashboard"

export function useTourInvite() {
	const router = useRouter()
	const auth = useAuth()
	const toast = useToast()
	const pathname = useRouterState({ select: (state) => state.location.pathname })
	const isDismissed = useSelector(tourInviteStore, (state) => state.isDismissed)
	const tour = findTour(DASHBOARD_TOUR_ID)

	const start = async () => {
		if (tour === undefined) return
		const isStarted = await startTour(tour, {
			currentPath: pathname,
			goTo: (path) => router.history.push(path),
		})
		if (!isStarted) toast.show({ title: m.admin_search_tour_missing(), tone: TOAST_TONE.info })
	}

	return {
		isVisible: !isDismissed && tour !== undefined && auth.hasPermission(PERMISSIONS.dashboard.view),
		title: m.layout_tour_title(),
		description: m.layout_tour_description(),
		startLabel: m.layout_tour_start(),
		dismissLabel: m.layout_tour_dismiss(),
		start,
		dismiss: dismissTourInvite,
	}
}
