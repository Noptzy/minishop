import { RiArrowLeftLine } from "@remixicon/react"
import { Link } from "@tanstack/react-router"
import { InlineNotification, ThemeIconButton } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import { TOAST_TONE } from "@web/libs/toast"
import { LoginForm } from "@web/routes/_public/auth/login/_components/login-form"
import { LoginMediaPanel } from "@web/routes/_public/auth/login/_components/login-media-panel"
import { useLoginNotice } from "@web/routes/_public/auth/login/_hooks/use-login-notice"
import type { ReactElement } from "react"

export function LoginPage(): ReactElement {
	const notice = useLoginNotice()

	return (
		<main className="flex min-h-dvh gap-2 bg-background-full p-2 lg:h-dvh lg:p-3">
			<LoginMediaPanel />
			<section className="relative flex min-w-0 flex-1 flex-col items-center px-6 py-8">
				<div className="absolute end-4 top-4">
					<ThemeIconButton />
				</div>
				<div className="flex w-full max-w-[26rem] flex-1 flex-col items-center justify-center text-center">
					<img
						src="/brand/icon-96.webp"
						alt=""
						width={56}
						height={56}
						className="size-14 rounded-2xl object-contain dark:hidden"
					/>
					<img
						src="/brand/icon-dark-512.webp"
						alt=""
						width={56}
						height={56}
						className="hidden size-14 rounded-2xl object-contain dark:block"
					/>
					<h1 className="mt-6 text-display-4-semibold tracking-tight text-text-primary">
						{m.login_title()}
					</h1>
					<p className="mt-2 text-headline-regular text-text-secondary">{m.login_description()}</p>
					{notice.isExpired && (
						<div className="mt-6 w-full text-start">
							<InlineNotification
								tone={TOAST_TONE.info}
								title={m.login_expired_title()}
								description={m.login_expired_description()}
							/>
						</div>
					)}
					<div className="mt-8 w-full">
						<LoginForm />
					</div>
					<Link
						to="/"
						className="mt-6 inline-flex h-10 items-center gap-2 rounded-full px-4 text-body-medium text-text-primary outline-none transition-colors duration-150 hover:bg-background-secondary-default focus-visible:ring-2 focus-visible:ring-border-focus-ring"
					>
						<RiArrowLeftLine className="size-4" aria-hidden />
						{m.login_back_to_store()}
					</Link>
				</div>
				<p className="max-w-[26rem] text-center text-caption-1-regular text-text-secondary">
					{m.login_footnote()}
				</p>
			</section>
		</main>
	)
}
