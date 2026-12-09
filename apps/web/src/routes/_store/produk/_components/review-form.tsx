import { TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import { useReviewForm } from "@web/routes/_store/produk/_hooks"
import type { ReactElement } from "react"

export function ReviewForm(): ReactElement {
	const view = useReviewForm()

	return (
		<form
			noValidate
			onSubmit={view.submit}
			className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-6"
		>
			<Typography as="h3" variant={TYPOGRAPHY_VARIANT.section}>
				{view.title}
			</Typography>
			<view.form.AppField name="rating">
				{(field) => (
					<field.FieldRating
						label={m.store_review_rating_label()}
						optionLabel={(rating) => m.store_review_rating_option({ rating })}
					/>
				)}
			</view.form.AppField>
			<view.form.AppField name="authorName">
				{(field) => (
					<field.FieldInput
						label={m.store_review_name_label()}
						placeholder={m.store_review_name_placeholder()}
						autoComplete="name"
					/>
				)}
			</view.form.AppField>
			<view.form.AppField name="comment">
				{(field) => (
					<field.FieldTextarea
						label={m.store_review_comment_label()}
						placeholder={m.store_review_comment_placeholder()}
						rows={4}
					/>
				)}
			</view.form.AppField>
			<view.form.AppForm>
				<view.form.SubmitButton label={m.store_review_submit()} pendingLabel={m.common_saving()} />
			</view.form.AppForm>
		</form>
	)
}
