function messageOf(error: unknown): string | null {
	if (typeof error === "string") return error === "" ? null : error
	if (typeof error === "object" && error !== null && "message" in error) {
		return typeof error.message === "string" ? error.message : null
	}
	return null
}

export function firstFieldError(errors: readonly unknown[]): string | null {
	for (const error of errors) {
		const message = messageOf(error)
		if (message !== null) return message
	}
	return null
}

type TFieldMetaLike = { isTouched: boolean; errors: readonly unknown[] }

export function visibleFieldError(meta: TFieldMetaLike): string | null {
	return meta.isTouched ? firstFieldError(meta.errors) : null
}
