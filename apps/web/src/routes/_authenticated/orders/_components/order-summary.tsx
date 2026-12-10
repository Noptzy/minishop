import { RiCalendarLine, RiMapPinLine, RiPhoneLine, RiUserLine } from "@remixicon/react"
import { TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import type { TOrderDetail } from "@web/routes/_authenticated/orders/_hooks"
import type { ComponentType, ReactElement } from "react"

type TOrderSummaryProps = {
	order: TOrderDetail
}

type TSummaryField = {
	id: string
	label: string
	value: string
	icon: ComponentType<{ className?: string }>
}

export function OrderSummary(props: TOrderSummaryProps): ReactElement {
	const fields: TSummaryField[] = [
		{
			id: "customer",
			label: m.order_field_customer(),
			value: props.order.customerName,
			icon: RiUserLine,
		},
		{
			id: "phone",
			label: m.order_field_phone(),
			value: props.order.customerPhone,
			icon: RiPhoneLine,
		},
		{
			id: "address",
			label: m.order_field_address(),
			value: props.order.customerAddress,
			icon: RiMapPinLine,
		},
		{
			id: "date",
			label: m.order_field_date(),
			value: props.order.createdLabel,
			icon: RiCalendarLine,
		},
	]

	return (
		<dl className="grid grid-cols-1 gap-x-6 gap-y-5 p-5 sm:grid-cols-2">
			{fields.map((field) => (
				<div key={field.id} className="flex min-w-0 items-start gap-3">
					<field.icon className="mt-0.5 size-5 shrink-0 text-foreground-icon-secondary" />
					<div className="flex min-w-0 flex-col gap-1">
						<Typography as="span" variant={TYPOGRAPHY_VARIANT.caption}>
							{field.label}
						</Typography>
						<Typography variant={TYPOGRAPHY_VARIANT.label} className="break-words">
							{field.value}
						</Typography>
					</div>
				</div>
			))}
		</dl>
	)
}
