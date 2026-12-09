const MAX_INITIALS = 2

export function toInitials(name: string | undefined): string {
	if (name === undefined) return ""
	return name
		.split(/\s+/)
		.filter(Boolean)
		.slice(0, MAX_INITIALS)
		.map((word) => word.charAt(0).toUpperCase())
		.join("")
}
