import { toast } from "@web/components/ui/base/toast/toast"
import { TOAST_TONE, type TToastTone } from "@web/libs/toast/tone"

type TToastAction = { label: string; onClick: () => void }

type TToastInput = {
	title: string
	description?: string
	tone?: TToastTone
	actions?: TToastAction[]
	id?: string
}

function show(input: TToastInput) {
	const tone = input.tone ?? TOAST_TONE.neutral
	return toast(input.title, {
		id: input.id,
		description: input.description,
		status: tone,
		actions: input.actions,
		duration: tone === TOAST_TONE.error ? Number.POSITIVE_INFINITY : undefined,
	})
}

export function useToast() {
	return { show, dismiss: toast.dismiss }
}
