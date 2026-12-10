import { InlineNotification, TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import { TOAST_TONE } from "@web/libs/toast"
import { LoginBrandPanel } from "@web/routes/_public/auth/login/_components/login-brand-panel"
import { LoginForm } from "@web/routes/_public/auth/login/_components/login-form"
import { useLoginNotice } from "@web/routes/_public/auth/login/_hooks/use-login-notice"
import type { ReactElement } from "react"

export function LoginPage(): ReactElement {
	const notice = useLoginNotice()

	return (
		<main className="flex min-h-dvh bg-background-full">
			<section className="flex flex-1 items-center justify-center p-6">
				<div className="flex w-full max-w-sm flex-col gap-6">
					<img
						src="/brand/logo.webp"
						alt={m.app_name()}
						width={140}
						height={36}
						className="h-9 w-auto self-start object-contain dark:hidden"
					/>
					<img
						src="/brand/logo-dark.webp"
						alt={m.app_name()}
						width={140}
						height={36}
						className="hidden h-9 w-auto self-start object-contain dark:block"
					/>
					<div className="flex flex-col gap-1">
						<Typography as="h1" variant={TYPOGRAPHY_VARIANT.title}>
							{m.login_title()}
						</Typography>
						<Typography variant={TYPOGRAPHY_VARIANT.subTitle}>{m.login_description()}</Typography>
					</div>
					{notice.isExpired && (
						<InlineNotification
							tone={TOAST_TONE.info}
							title={m.login_expired_title()}
							description={m.login_expired_description()}
						/>
					)}
					<LoginForm />
				</div>
			</section>
			<LoginBrandPanel />
		</main>
	)
}
