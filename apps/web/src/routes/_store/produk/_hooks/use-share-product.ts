import { m } from "@web/libs/paraglide"
import { TOAST_TONE, useToast } from "@web/libs/toast"

export function useShareProduct() {
	const toast = useToast()

	return async (name: string): Promise<void> => {
		const url = window.location.href

		if (typeof navigator.share === "function") {
			try {
				await navigator.share({ title: name, url })
			} catch {
				return
			}
			return
		}

		try {
			await navigator.clipboard.writeText(url)
			toast.show({ title: m.store_share_copied(), description: name, tone: TOAST_TONE.success })
		} catch {
			toast.show({ title: m.store_share_failed(), tone: TOAST_TONE.error })
		}
	}
}
