import { useSelector } from "@tanstack/react-form"
import { Button } from "@web/components/ui/base/buttons/button"
import { SpinnerGlyph } from "@web/components/ui/base/spinner/spinner"
import { useFormContext } from "@web/components/ui/form/form-contexts"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

type TSubmitButtonProps = {
	label: string
	pendingLabel: string
	isDisabled?: boolean
	isFullWidth?: boolean
	className?: string
}

function PendingGlyph(props: { className?: string }): ReactElement {
	return <SpinnerGlyph size="sm" className={props.className} />
}

export function SubmitButton(props: TSubmitButtonProps): ReactElement {
	const form = useFormContext()
	const isSubmitting = useSelector(form.store, (state) => state.isSubmitting)

	return (
		<Button
			type="submit"
			disabled={isSubmitting || props.isDisabled}
			leadingIcon={isSubmitting ? PendingGlyph : undefined}
			className={cx(props.isFullWidth && "w-full", props.className)}
		>
			{isSubmitting ? props.pendingLabel : props.label}
		</Button>
	)
}
