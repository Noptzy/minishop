import { type TPermission, useAuth } from "@web/libs/auth"
import type { ReactElement, ReactNode } from "react"

type TGuardProps = {
	permissions: TPermission[]
	children: ReactNode
}

export function Guard(props: TGuardProps): ReactElement {
	const auth = useAuth()
	const isAllowed = props.permissions.every((permission) => auth.hasPermission(permission))

	return <>{isAllowed && props.children}</>
}
