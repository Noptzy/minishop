import { RiMailLine } from "@remixicon/react"
import { m } from "@web/libs/paraglide"
import { useLoginForm } from "@web/routes/_public/auth/login/_hooks"
import type { ReactElement } from "react"

export function LoginForm(): ReactElement {
	const view = useLoginForm()

	return (
		<form noValidate onSubmit={view.submit} className="flex flex-col gap-4">
			<view.form.AppField name="email">
				{(field) => (
					<field.FieldInput
						label={m.login_email()}
						type="email"
						icon={RiMailLine}
						autoComplete="username"
						placeholder={m.login_email_placeholder()}
						autoFocus
					/>
				)}
			</view.form.AppField>
			<view.form.AppField name="password">
				{(field) => (
					<field.FieldPassword label={m.login_password()} autoComplete="current-password" />
				)}
			</view.form.AppField>
			<view.form.AppForm>
				<view.form.SubmitButton
					label={m.login_submit()}
					pendingLabel={m.login_submitting()}
					isFullWidth
				/>
			</view.form.AppForm>
		</form>
	)
}
