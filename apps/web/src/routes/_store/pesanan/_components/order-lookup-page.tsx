import { RiFileList3Line } from "@remixicon/react"
import { Link } from "@tanstack/react-router"
import { TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import { useOrderLookup } from "@web/routes/_store/pesanan/_hooks/use-order-lookup"
import type { ReactElement } from "react"

export function OrderLookupPage(): ReactElement {
	const view = useOrderLookup()

	return (
		<div className="mx-auto flex max-w-xl flex-col gap-8 px-4 py-12 sm:px-6">
			<div className="flex flex-col gap-3">
				<Typography as="h1" variant={TYPOGRAPHY_VARIANT.title} className="text-3xl">
					{m.store_lookup_title()}
				</Typography>
				<Typography variant={TYPOGRAPHY_VARIANT.subTitle}>
					{m.store_lookup_description()}
				</Typography>
			</div>
			<form noValidate onSubmit={view.submit} className="flex flex-col gap-4">
				<view.form.AppField name="number">
					{(field) => (
						<field.FieldInput
							label={m.store_lookup_label()}
							icon={RiFileList3Line}
							placeholder={m.store_lookup_placeholder()}
							autoComplete="off"
							autoFocus
						/>
					)}
				</view.form.AppField>
				<view.form.AppForm>
					<view.form.SubmitButton
						label={m.store_lookup_submit()}
						pendingLabel={m.common_loading()}
						isFullWidth
					/>
				</view.form.AppForm>
			</form>
			<section className="flex flex-col gap-2 rounded-3xl bg-background-secondary-default p-6">
				<Typography as="h2" variant={TYPOGRAPHY_VARIANT.label}>
					{m.store_lookup_help_title()}
				</Typography>
				<Typography variant={TYPOGRAPHY_VARIANT.paragraph}>{m.store_lookup_help_text()}</Typography>
				<Link
					to="/produk"
					search={{ page: 1, q: "", category: "all", sort: "createdAt:desc" }}
					className="mt-2 inline-flex h-11 items-center self-start rounded-xl bg-accent-600 px-5 text-body-medium text-text-white hover:bg-accent-700"
				>
					{m.store_lookup_help_action()}
				</Link>
			</section>
		</div>
	)
}
