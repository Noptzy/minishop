import { useAuth, useSignOut } from "@web/libs/auth"
import { m } from "@web/libs/paraglide"
import { toInitials } from "@web/utils"

export function useAccountMenu() {
	const auth = useAuth()
	const signOut = useSignOut()
	const admin = auth.session?.admin

	return {
		name: admin?.name ?? "",
		email: admin?.email ?? "",
		initials: toInitials(admin?.name),
		signOutLabel: signOut.isPending ? m.layout_signing_out() : m.layout_sign_out(),
		signOut: () => signOut.mutate(),
	}
}
