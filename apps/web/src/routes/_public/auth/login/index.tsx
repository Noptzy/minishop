import { createFileRoute } from "@tanstack/react-router"
import { LoginPage } from "@web/routes/_public/auth/login/_components"
import { loginSearchSchema } from "@web/routes/_public/auth/login/_schema"

export const Route = createFileRoute("/_public/auth/login/")({
	validateSearch: loginSearchSchema,
	component: LoginPage,
})
