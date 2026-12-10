import { RiEyeLine, RiEyeOffLine, RiLockPasswordLine } from "@remixicon/react"
import { Button } from "@web/components/ui/base/buttons/button"
import { Input } from "@web/components/ui/base/input/input"
import { m } from "@web/libs/paraglide"
import { type ReactElement, useState } from "react"

type TPasswordInputProps = {
	label: string
	value: string
	autoComplete: "current-password" | "new-password"
	errorMessage?: string
	onChange: (value: string) => void
	onBlur: () => void
	placeholder?: string
	isLabelHidden?: boolean
	fieldClassName?: string
}

export function PasswordInput(props: TPasswordInputProps): ReactElement {
	const [isRevealed, setRevealed] = useState(false)

	return (
		<Input
			label={props.isLabelHidden ? undefined : props.label}
			aria-label={props.isLabelHidden ? props.label : undefined}
			placeholder={props.placeholder}
			fieldClassName={props.fieldClassName}
			type={isRevealed ? "text" : "password"}
			autoComplete={props.autoComplete}
			leadingIcon={RiLockPasswordLine}
			value={props.value}
			onChange={props.onChange}
			onBlur={props.onBlur}
			isInvalid={props.errorMessage !== undefined}
			errorMessage={props.errorMessage}
			trailingAddon={
				<Button
					type="button"
					variant="ghost"
					size="xs"
					iconOnly
					leadingIcon={isRevealed ? RiEyeOffLine : RiEyeLine}
					aria-label={isRevealed ? m.auth_hide_password() : m.auth_show_password()}
					aria-pressed={isRevealed}
					onClick={() => setRevealed(!isRevealed)}
				/>
			}
		/>
	)
}
