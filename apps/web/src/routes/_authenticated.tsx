import { createFileRoute, redirect } from "@tanstack/react-router"
import { AppShell } from "@web/components/layout"

export const Route = createFileRoute("/_authenticated")({
	beforeLoad: ({ context, location }) => {
		if (context.session !== null) return
		throw redirect({ to: "/auth/login", search: { redirect: location.href } })
	},
	component: AppShell,
})
