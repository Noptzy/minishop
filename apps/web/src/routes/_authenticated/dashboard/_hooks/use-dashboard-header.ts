import { useAuth } from "@web/libs/auth"
import { m } from "@web/libs/paraglide"
import { useDashboardRange } from "@web/routes/_authenticated/dashboard/_hooks/use-dashboard-range"
import { formatFullDate } from "@web/utils"

export function firstName(name: string | undefined): string {
	return name?.trim().split(/\s+/)[0] ?? ""
}

export function useDashboardHeader() {
	const auth = useAuth()
	const range = useDashboardRange()

	return {
		date: formatFullDate(new Date()),
		title: m.dashboard_greeting({
			name: firstName(auth.session?.admin?.name) || m.nav_dashboard(),
		}),
		lead: m.dashboard_intro_lead(),
		range: m.dashboard_intro_range({ days: range.days }),
		tail: m.dashboard_intro_tail(),
	}
}
