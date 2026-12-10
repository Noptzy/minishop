import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

export type TFilterChip = { id: string; label: string; imageUrl?: string }

type TFilterChipsProps = {
	chips: TFilterChip[]
	value: string
	label: string
	onChange: (chipId: string) => void
}

export function FilterChips(props: TFilterChipsProps): ReactElement {
	return (
		<fieldset className="m-0 flex min-w-0 flex-wrap justify-center gap-2 border-0 p-0">
			<legend className="sr-only">{props.label}</legend>
			{props.chips.map((chip) => {
				const isSelected = chip.id === props.value
				return (
					<button
						key={chip.id}
						type="button"
						aria-pressed={isSelected}
						onClick={() => props.onChange(chip.id)}
						className={cx(
							"store-press store-ring flex h-11 items-center gap-2.5 rounded-full text-body-medium shadow-sm outline-none",
							chip.imageUrl ? "ps-1.5 pe-4" : "px-4",
							isSelected
								? "bg-text-primary text-background-full"
								: "bg-background-primary-default text-text-primary ring-1 ring-inset ring-separator-border hover:bg-background-secondary-hover",
						)}
					>
						{chip.imageUrl && (
							<img
								src={chip.imageUrl}
								alt=""
								width={32}
								height={32}
								loading="lazy"
								className="size-8 shrink-0 rounded-full object-cover"
							/>
						)}
						{chip.label}
					</button>
				)
			})}
		</fieldset>
	)
}
