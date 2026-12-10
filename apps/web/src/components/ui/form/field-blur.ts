type TBlurableField = {
	handleBlur: () => void
	validate: (cause: "change") => unknown
}

export function blurAndValidate(field: TBlurableField): () => void {
	return () => {
		field.handleBlur()
		void field.validate("change")
	}
}
