import { RiStarFill, RiStarLine } from "@remixicon/react"
import { blurAndValidate } from "@web/components/ui/form/field-blur"
import { visibleFieldError } from "@web/components/ui/form/first-field-error"
import { useFieldContext } from "@web/components/ui/form/form-contexts"
import { TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui/typography"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

type TFieldRatingProps = {
	label: string
	optionLabel: (rating: number) => string
}

const OPTIONS = [1, 2, 3, 4, 5] as const

export function FieldRating(props: TFieldRatingProps): ReactElement {
	const field = useFieldContext<number>()
	const error = visibleFieldError(field.state.meta)

	return (
		<fieldset className="flex flex-col gap-2" aria-invalid={error !== null}>
			<legend className="text-body-medium text-text-primary">{props.label}</legend>
			<div className="flex gap-1">
				{OPTIONS.map((option) => {
					const isOn = option <= field.state.value
					return (
						<button
							key={option}
							type="button"
							aria-label={props.optionLabel(option)}
							aria-pressed={field.state.value === option}
							onClick={() => field.handleChange(option)}
							onBlur={blurAndValidate(field)}
							className={cx(
								"rounded-lg p-1 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-border-focus-ring",
								isOn && "text-yellow-500",
								!isOn && "text-foreground-icon-tertiary hover:text-yellow-500",
							)}
						>
							{isOn && <RiStarFill className="size-8" aria-hidden />}
							{!isOn && <RiStarLine className="size-8" aria-hidden />}
						</button>
					)
				})}
			</div>
			{error && (
				<Typography variant={TYPOGRAPHY_VARIANT.caption} className="text-text-error-primary">
					{error}
				</Typography>
			)}
		</fieldset>
	)
}
