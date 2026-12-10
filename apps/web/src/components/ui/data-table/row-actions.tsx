import type { ReactElement, ReactNode } from "react"

type TRowActionsProps = {
	children: ReactNode
}

export function RowActions(props: TRowActionsProps): ReactElement {
	return <div className="flex items-center justify-end gap-1">{props.children}</div>
}
