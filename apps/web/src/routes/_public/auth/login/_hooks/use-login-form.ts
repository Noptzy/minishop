import { getRouteApi, useRouter } from "@tanstack/react-router"
import { applyServerFieldErrors, useAppForm } from "@web/components/ui/form"
import { useLogin } from "@web/routes/_public/auth/login/_apis"
import {
	EMPTY_LOGIN,
	loginSchema,
	safeRedirectTarget,
} from "@web/routes/_public/auth/login/_schema"
import type { FormEvent } from "react"

const loginRoute = getRouteApi("/_public/auth/login/")

export function useLoginForm() {
	const router = useRouter()
	const search = loginRoute.useSearch()
	const login = useLogin()

	const form = useAppForm({
		defaultValues: EMPTY_LOGIN,
		validators: { onChange: loginSchema, onSubmit: loginSchema },
		onSubmit: async ({ value, formApi }) => {
			try {
				await login.mutateAsync(value)
				router.history.push(safeRedirectTarget(search.redirect))
			} catch (error) {
				applyServerFieldErrors(formApi, error)
			}
		},
	})

	return {
		form,
		submit: (event: FormEvent<HTMLFormElement>) => {
			event.preventDefault()
			event.stopPropagation()
			void form.handleSubmit()
		},
	}
}
