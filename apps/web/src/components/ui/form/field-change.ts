const NON_DIGIT = /\D/g

export function onlyDigits(value: string): string {
	return value.replace(NON_DIGIT, "")
}

export function createChangeHandler(
	handleChange: (value: string) => void,
	isDigitsOnly: boolean | undefined,
): (value: string) => void {
	return (value) => handleChange(isDigitsOnly ? onlyDigits(value) : value)
}
