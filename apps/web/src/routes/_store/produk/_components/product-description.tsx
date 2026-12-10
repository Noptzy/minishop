import { m } from "@web/libs/paraglide"
import { DescriptionBlocks } from "@web/routes/_store/produk/_components/description-blocks"
import { DescriptionDrawer } from "@web/routes/_store/produk/_components/description-drawer"
import { useProductDescription } from "@web/routes/_store/produk/_hooks/use-product-description"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

export function ProductDescription(): ReactElement | null {
	const view = useProductDescription()

	if (view.blocks.length === 0) return null

	return (
		<section className="flex flex-col gap-4 rounded-3xl border border-separator-border bg-background-primary-default p-5 shadow-sm xl:min-h-0 xl:flex-1">
			<h2 className="text-title-2-semibold text-text-primary">{m.store_description_title()}</h2>
			<div
				className={cx(
					"relative",
					view.isLong && "max-h-56 overflow-hidden xl:max-h-none xl:min-h-0 xl:flex-1",
				)}
			>
				<DescriptionBlocks blocks={view.blocks} />
				{view.isLong && (
					<div
						aria-hidden
						className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-background-primary-default to-transparent"
					/>
				)}
			</div>
			{view.isLong && (
				<DescriptionDrawer
					title={m.store_description_title()}
					readMoreLabel={m.store_description_read_more()}
					closeLabel={m.store_description_close()}
					blocks={view.blocks}
					triggerClassName="w-full rounded-full"
				/>
			)}
		</section>
	)
}
