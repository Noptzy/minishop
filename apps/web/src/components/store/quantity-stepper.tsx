import { RiAddLine, RiSubtractLine } from "@remixicon/react"
import { Button, TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import type { ReactElement } from "react"

type TQuantityStepperProps = {
	value: number
	min?: number
	max: number
	onChange: (next: number) => void
	name: string
}

export function QuantityStepper(props: TQuantityStepperProps): ReactElement {
	const min = props.min ?? 1

	return (
		<fieldset className="m-0 inline-flex min-w-0 items-center gap-1 rounded-xl border border-border-button-default bg-background-primary-default p-1">
			<legend className="sr-only">{m.store_quantity_group({ name: props.name })}</legend>
			<Button
				variant="ghost"
				size="small"
				iconOnly
				leadingIcon={RiSubtractLine}
				aria-label={m.store_quantity_less()}
				disabled={props.value <= min}
				onClick={() => props.onChange(props.value - 1)}
			/>
			<Typography
				as="span"
				variant={TYPOGRAPHY_VARIANT.label}
				className="min-w-8 text-center tabular-nums"
			>
				<output aria-live="polite">{props.value}</output>
			</Typography>
			<Button
				variant="ghost"
				size="small"
				iconOnly
				leadingIcon={RiAddLine}
				aria-label={m.store_quantity_more()}
				disabled={props.value >= props.max}
				onClick={() => props.onChange(props.value + 1)}
			/>
		</fieldset>
	)
}
