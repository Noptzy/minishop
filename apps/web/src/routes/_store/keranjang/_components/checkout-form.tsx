import { RiPhoneLine, RiUserLine } from "@remixicon/react"
import { TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import { useCheckoutForm } from "@web/routes/_store/keranjang/_hooks"
import type { ReactElement } from "react"

export function CheckoutForm(): ReactElement {
	const view = useCheckoutForm()

	return (
		<form noValidate onSubmit={view.submit} className="flex flex-col gap-4">
			<Typography as="h2" variant={TYPOGRAPHY_VARIANT.section}>
				{m.store_checkout_title()}
			</Typography>
			<view.form.AppField name="customerName">
				{(field) => (
					<field.FieldInput
						label={m.store_checkout_name()}
						icon={RiUserLine}
						autoComplete="name"
						placeholder={m.store_checkout_name_placeholder()}
					/>
				)}
			</view.form.AppField>
			<view.form.AppField name="customerPhone">
				{(field) => (
					<field.FieldInput
						label={m.store_checkout_phone()}
						type="tel"
						icon={RiPhoneLine}
						autoComplete="tel"
						inputMode="tel"
						placeholder={m.store_checkout_phone_placeholder()}
					/>
				)}
			</view.form.AppField>
			<view.form.AppField name="customerAddress">
				{(field) => (
					<field.FieldTextarea
						label={m.store_checkout_address()}
						placeholder={m.store_checkout_address_placeholder()}
						rows={3}
					/>
				)}
			</view.form.AppField>
			<Typography variant={TYPOGRAPHY_VARIANT.caption}>
				{m.store_checkout_payment_note()}
			</Typography>
			<view.form.AppForm>
				<view.form.SubmitButton
					label={view.submitLabel}
					pendingLabel={m.store_checkout_pending()}
					isDisabled={!view.canCheckout}
					isFullWidth
				/>
			</view.form.AppForm>
		</form>
	)
}
