import { Notification } from "@web/components/ui/base/notification/notification"
import { TOAST_TONE, type TToastTone } from "@web/libs/toast"
import type { ReactElement } from "react"

type TInlineNotificationProps = {
	title: string
	description?: string
	tone?: TToastTone
}

export function InlineNotification(props: TInlineNotificationProps): ReactElement {
	return (
		<Notification
			title={props.title}
			description={props.description}
			status={props.tone ?? TOAST_TONE.info}
			dismissible={false}
			className="w-full max-w-none"
		/>
	)
}
