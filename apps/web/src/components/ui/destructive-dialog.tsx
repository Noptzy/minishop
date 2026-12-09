import { AlertDialog } from "@web/components/ui/base/modal/modal"
import { m } from "@web/libs/paraglide"
import type { ReactElement, ReactNode } from "react"

type TDestructiveDialogProps = {
	isOpen: boolean
	onOpenChange: (isOpen: boolean) => void
	title: string
	description: string
	confirmLabel: string
	pendingLabel: string
	onConfirm: () => Promise<unknown>
	children?: ReactNode
}

export function DestructiveDialog(props: TDestructiveDialogProps): ReactElement {
	return (
		<AlertDialog
			isOpen={props.isOpen}
			onOpenChange={props.onOpenChange}
			variant="danger"
			title={props.title}
			description={props.description}
			confirmLabel={props.confirmLabel}
			pendingLabel={props.pendingLabel}
			cancelLabel={m.common_cancel()}
			onConfirm={props.onConfirm}
		>
			{props.children}
		</AlertDialog>
	)
}
