import type { ReactElement } from "react"
import { Radio, RadioGroup } from "react-aria-components"

export type TRadioOption = { id: string; label: string }

type TRadioListProps = {
	label: string
	value: string
	options: TRadioOption[]
	onChange: (id: string) => void
}

export function RadioList(props: TRadioListProps): ReactElement {
	return (
		<RadioGroup
			aria-label={props.label}
			value={props.value}
			onChange={props.onChange}
			className="flex flex-col gap-0.5"
		>
			{props.options.map((option) => (
				<Radio
					key={option.id}
					value={option.id}
					className="group flex cursor-pointer items-center gap-3 rounded-xl px-2 py-2.5 text-body-medium text-text-primary outline-none transition-colors hover:bg-background-secondary-hover data-[focus-visible]:ring-2 data-[focus-visible]:ring-border-focus-ring"
				>
					<span
						aria-hidden
						className="grid size-5 shrink-0 place-items-center rounded-full border-2 border-border-button-default transition-colors group-data-[selected]:border-accent-600"
					>
						<span className="size-2.5 scale-0 rounded-full bg-accent-600 transition-transform duration-150 group-data-[selected]:scale-100" />
					</span>
					{option.label}
				</Radio>
			))}
		</RadioGroup>
	)
}
