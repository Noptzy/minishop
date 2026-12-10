import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

export type TFilterChip = { id: string; label: string }

type TFilterChipsProps = {
	chips: TFilterChip[]
	value: string
	label: string
	onChange: (chipId: string) => void
}

export function FilterChips(props: TFilterChipsProps): ReactElement {
	return (
		<fieldset className="m-0 flex min-w-0 flex-wrap gap-2 border-0 p-0">
			<legend className="sr-only">{props.label}</legend>
			{props.chips.map((chip) => (
				<button
					key={chip.id}
					type="button"
					aria-pressed={chip.id === props.value}
					onClick={() => props.onChange(chip.id)}
					className={cx(
						"h-9 rounded-full border px-4 text-body-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-border-focus-ring",
						chip.id === props.value && "border-text-primary bg-text-primary text-background-full",
						chip.id !== props.value &&
							"border-border-button-default bg-background-primary-default text-text-secondary hover:bg-background-secondary-hover",
					)}
				>
					{chip.label}
				</button>
			))}
		</fieldset>
	)
}
