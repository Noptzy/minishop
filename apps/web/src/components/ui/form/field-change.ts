const NON_DIGIT = /\D/g

export function onlyDigits(value: string): string {
	return value.replace(NON_DIGIT, "")
}

const THOUSANDS_BOUNDARY = /\B(?=(\d{3})+(?!\d))/g

export function groupThousands(digits: string): string {
	return digits.replace(THOUSANDS_BOUNDARY, ".")
}

export function createChangeHandler(
	handleChange: (value: string) => void,
	isDigitsOnly: boolean | undefined,
): (value: string) => void {
	return (value) => handleChange(isDigitsOnly ? onlyDigits(value) : value)
}
