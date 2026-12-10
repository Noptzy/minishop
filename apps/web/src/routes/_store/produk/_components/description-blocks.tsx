import type { TDescriptionBlock } from "@web/routes/_store/produk/_hooks/to-description-blocks"
import type { ReactElement } from "react"

type TDescriptionBlocksProps = {
	blocks: TDescriptionBlock[]
}

export function DescriptionBlocks(props: TDescriptionBlocksProps): ReactElement {
	return (
		<div className="flex flex-col gap-3">
			{props.blocks.map((block) => {
				if (block.kind === "heading") {
					return (
						<h3 key={block.id} className="pt-1 text-body-semibold text-text-primary">
							{block.text}
						</h3>
					)
				}
				if (block.kind === "paragraph") {
					return (
						<p key={block.id} className="whitespace-pre-line text-body-regular text-text-primary">
							{block.text}
						</p>
					)
				}
				if (block.kind === "bullets") {
					return (
						<ul
							key={block.id}
							className="flex list-disc flex-col gap-1 ps-5 text-body-regular text-text-primary marker:text-text-tertiary"
						>
							{block.items.map((item) => (
								<li key={item}>{item}</li>
							))}
						</ul>
					)
				}
				return (
					<dl key={block.id} className="flex flex-col gap-1.5">
						{block.rows.map((row) => (
							<div key={row.label} className="flex flex-wrap gap-x-2">
								<dt className="text-body-semibold text-text-primary">{row.label}:</dt>
								<dd className="text-body-regular text-text-primary">{row.value}</dd>
							</div>
						))}
					</dl>
				)
			})}
		</div>
	)
}
