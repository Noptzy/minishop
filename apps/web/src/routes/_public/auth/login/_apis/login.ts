import { useMutation, useQueryClient } from "@tanstack/react-query"
import { api, type paths, saveToken, unwrap } from "@web/libs/api"
import { authKeys } from "@web/libs/auth"
import { m } from "@web/libs/paraglide"
import { TOAST_TONE, useToast } from "@web/libs/toast"
import { loginErrorMessage } from "@web/routes/_public/auth/login/_apis/login-error"
import type { TLoginValues } from "@web/routes/_public/auth/login/_schema"

type TLoginResponse =
	paths["/v1/admin/login"]["post"]["responses"][200]["content"]["application/json"]

export type TLoginToken = TLoginResponse["data"]

const LOGIN_ERROR_TOAST_ID = "login-error"

export function useLogin() {
	const queryClient = useQueryClient()
	const toast = useToast()

	return useMutation({
		mutationKey: authKeys.signIn(),
		mutationFn: async (input: TLoginValues) =>
			unwrap<TLoginToken>(await api.POST("/v1/admin/login", { body: input }), m.login_failed()),
		onMutate: () => toast.dismiss(LOGIN_ERROR_TOAST_ID),
		onSuccess: (data) => {
			toast.dismiss(LOGIN_ERROR_TOAST_ID)
			saveToken(data.token)
			queryClient.removeQueries({ queryKey: authKeys.me() })
		},
		onError: (error) =>
			toast.show({
				id: LOGIN_ERROR_TOAST_ID,
				title: loginErrorMessage(error),
				tone: TOAST_TONE.error,
			}),
	})
}
