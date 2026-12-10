import { RiMailLine } from "@remixicon/react"
import { m } from "@web/libs/paraglide"
import { useLoginForm } from "@web/routes/_public/auth/login/_hooks"
import type { ReactElement } from "react"

const PILL_FIELD = "h-14 rounded-full bg-background-secondary-default px-5"

export function LoginForm(): ReactElement {
	const view = useLoginForm()

	return (
		<form noValidate onSubmit={view.submit} className="flex w-full flex-col gap-3 text-start">
			<view.form.AppField name="email">
				{(field) => (
					<field.FieldInput
						label={m.login_email()}
						isLabelHidden
						type="email"
						icon={RiMailLine}
						autoComplete="username"
						placeholder={m.login_email_placeholder()}
						fieldClassName={PILL_FIELD}
						autoFocus
					/>
				)}
			</view.form.AppField>
			<view.form.AppField name="password">
				{(field) => (
					<field.FieldPassword
						label={m.login_password()}
						isLabelHidden
						placeholder={m.login_password_placeholder()}
						autoComplete="current-password"
						fieldClassName={PILL_FIELD}
					/>
				)}
			</view.form.AppField>
			<view.form.AppForm>
				<view.form.SubmitButton
					label={m.login_submit()}
					pendingLabel={m.login_submitting()}
					isFullWidth
					className="mt-3 h-14 rounded-full text-headline-medium shadow-nav-selected"
				/>
			</view.form.AppForm>
		</form>
	)
}
