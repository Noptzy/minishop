import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useRouter } from "@tanstack/react-router"
import { api, clearToken, unwrapEmpty } from "@web/libs/api"
import { authKeys } from "@web/libs/auth/me-query"
import { m } from "@web/libs/paraglide"

export function useSignOut() {
	const queryClient = useQueryClient()
	const router = useRouter()

	return useMutation({
		mutationKey: authKeys.signOut(),
		mutationFn: async () =>
			unwrapEmpty(await api.POST("/v1/admin/logout"), m.auth_sign_out_failed()),
		onSettled: async () => {
			clearToken()
			queryClient.clear()
			await router.navigate({ to: "/auth/login" })
		},
	})
}
