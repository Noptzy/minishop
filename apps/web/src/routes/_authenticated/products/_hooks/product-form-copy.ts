import { m } from "@web/libs/paraglide"

type TProductFormCopy = {
	title: string
	description: string
	submitLabel: string
}

export function productFormCopy(isEdit: boolean, isReviewing: boolean): TProductFormCopy {
	if (isEdit && isReviewing) {
		return {
			title: m.product_review_title(),
			description: m.product_review_description(),
			submitLabel: m.product_review_confirm(),
		}
	}
	if (isEdit) {
		return {
			title: m.product_edit_title(),
			description: m.product_edit_description(),
			submitLabel: m.product_review_changes(),
		}
	}
	return {
		title: m.product_create_title(),
		description: m.product_create_description(),
		submitLabel: m.product_create_submit(),
	}
}
