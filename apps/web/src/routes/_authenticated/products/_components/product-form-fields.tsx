import { RiCoinsLine, RiShoppingBag3Line, RiStackLine } from "@remixicon/react"
import { withForm } from "@web/components/ui/form"
import { m } from "@web/libs/paraglide"
import { EMPTY_PRODUCT } from "@web/routes/_authenticated/products/_schema"
import type { ReactElement } from "react"

type TCategoryOption = { id: string; label: string }

export const ProductFormFields = withForm({
	defaultValues: EMPTY_PRODUCT,
	props: {
		categoryOptions: [] as TCategoryOption[],
		hasStock: true,
	},
	render: function Render({ form, categoryOptions, hasStock }): ReactElement {
		return (
			<div className="flex flex-col gap-4">
				<form.AppField name="name">
					{(field) => (
						<field.FieldInput
							label={m.product_field_name()}
							icon={RiShoppingBag3Line}
							placeholder={m.product_name_placeholder()}
							autoFocus
						/>
					)}
				</form.AppField>
				<form.AppField name="categoryId">
					{(field) => (
						<field.FieldSelect
							label={m.product_field_category()}
							placeholder={m.product_category_placeholder()}
							options={categoryOptions}
						/>
					)}
				</form.AppField>
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<form.AppField name="price">
						{(field) => (
							<field.FieldInput
								label={m.product_field_price()}
								icon={RiCoinsLine}
								inputMode="numeric"
								isDigitsOnly
								placeholder={m.product_price_placeholder()}
							/>
						)}
					</form.AppField>
					{hasStock && (
						<form.AppField name="stock">
							{(field) => (
								<field.FieldInput
									label={m.product_field_stock()}
									icon={RiStackLine}
									inputMode="numeric"
									isDigitsOnly
								/>
							)}
						</form.AppField>
					)}
				</div>
				<form.AppField name="description">
					{(field) => (
						<field.FieldTextarea
							label={m.product_field_description()}
							placeholder={m.product_description_placeholder()}
							rows={4}
						/>
					)}
				</form.AppField>
				<form.AppField name="imageUrls">
					{(field) => (
						<field.FieldTextarea
							label={m.product_field_images()}
							placeholder={m.product_images_placeholder()}
							rows={4}
						/>
					)}
				</form.AppField>
			</div>
		)
	},
})
