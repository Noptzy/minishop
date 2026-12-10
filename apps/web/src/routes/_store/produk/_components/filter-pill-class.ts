import { cx } from "@web/utils/cx"

export function filterPillClass(isActive: boolean): string {
	return cx(
		"store-press h-10 shrink-0 rounded-full px-4 shadow-sm ring-1 ring-inset",
		isActive
			? "bg-accent-100 text-accent-700 ring-accent-600 dark:bg-accent-900 dark:text-accent-200"
			: "bg-background-primary-default text-text-primary ring-separator-border",
	)
}
