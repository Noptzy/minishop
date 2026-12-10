import { useRouter } from "@tanstack/react-router"
import { useAppForm } from "@web/components/ui/form"
import { parseOrderNumber } from "@web/libs/storefront"
import {
	EMPTY_ORDER_LOOKUP,
	orderLookupSchema,
} from "@web/routes/_store/pesanan/_schema/order-lookup-schema"
import type { FormEvent } from "react"

export function useOrderLookup() {
	const router = useRouter()

	const form = useAppForm({
		defaultValues: EMPTY_ORDER_LOOKUP,
		validators: { onChange: orderLookupSchema, onSubmit: orderLookupSchema },
		onSubmit: async ({ value }) => {
			const orderId = parseOrderNumber(value.number)
			if (orderId === null) return
			await router.navigate({ to: "/pesanan/$orderId", params: { orderId } })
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
