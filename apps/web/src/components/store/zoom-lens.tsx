import type { ReactElement } from "react"

type TZoomLensProps = { src: string }

export function ZoomLens(props: TZoomLensProps): ReactElement {
	return (
		<div
			aria-hidden
			data-testid="zoom-lens"
			className="pointer-events-none absolute z-10 hidden size-40 rounded-full border-2 border-background-primary-default bg-no-repeat opacity-0 shadow-xl transition-opacity duration-150 group-hover/lens:opacity-100 [@media(hover:hover)]:block"
			style={{
				left: "calc(var(--lens-x, 50%) - 5rem)",
				top: "calc(var(--lens-y, 50%) - 5rem)",
				backgroundImage: `url("${props.src}")`,
				backgroundSize: "var(--lens-bg-width, 250%) var(--lens-bg-height, 250%)",
				backgroundPosition: "var(--lens-bg-x, 0) var(--lens-bg-y, 0)",
			}}
		/>
	)
}
