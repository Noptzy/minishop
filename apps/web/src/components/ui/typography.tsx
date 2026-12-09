import { cx } from "@web/utils/cx"
import { cva } from "class-variance-authority"
import type { ReactElement, ReactNode } from "react"

export const TYPOGRAPHY_VARIANT = {
	title: "title",
	subTitle: "sub-title",
	section: "section",
	paragraph: "paragraph",
	caption: "caption",
	label: "label",
	muted: "muted",
} as const

export type TTypographyVariant = (typeof TYPOGRAPHY_VARIANT)[keyof typeof TYPOGRAPHY_VARIANT]

const typographyVariants = cva("", {
	variants: {
		variant: {
			[TYPOGRAPHY_VARIANT.title]: "text-title-2-semibold text-text-primary",
			[TYPOGRAPHY_VARIANT.subTitle]: "text-body-regular text-text-secondary",
			[TYPOGRAPHY_VARIANT.section]: "text-headline-medium text-text-primary",
			[TYPOGRAPHY_VARIANT.paragraph]: "text-body-regular text-text-secondary",
			[TYPOGRAPHY_VARIANT.caption]: "text-caption-1-regular text-text-tertiary",
			[TYPOGRAPHY_VARIANT.label]: "text-body-medium text-text-primary",
			[TYPOGRAPHY_VARIANT.muted]: "text-body-regular text-text-tertiary",
		},
	},
	defaultVariants: { variant: TYPOGRAPHY_VARIANT.paragraph },
})

type TTypographyProps = {
	variant?: TTypographyVariant
	as?: "p" | "h1" | "h2" | "h3" | "span" | "div"
	className?: string
	children?: ReactNode
}

const EMPTY_PLACEHOLDER = "-"

export function Typography(props: TTypographyProps): ReactElement {
	const Tag = props.as ?? "p"
	const isEmpty = props.children === undefined || props.children === null || props.children === ""

	return (
		<Tag className={cx(typographyVariants({ variant: props.variant }), props.className)}>
			{isEmpty ? EMPTY_PLACEHOLDER : props.children}
		</Tag>
	)
}
