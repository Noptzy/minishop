import { Button, CloseButton } from "@web/components/ui"
import { Drawer, DrawerTrigger } from "@web/components/ui/base/drawer/drawer"
import { DescriptionBlocks } from "@web/routes/_store/produk/_components/description-blocks"
import type { TDescriptionBlock } from "@web/routes/_store/produk/_hooks/to-description-blocks"
import type { ReactElement } from "react"

type TDescriptionDrawerProps = {
	title: string
	readMoreLabel: string
	closeLabel: string
	blocks: TDescriptionBlock[]
	triggerClassName?: string
}

export function DescriptionDrawer(props: TDescriptionDrawerProps): ReactElement {
	return (
		<DrawerTrigger>
			<Button
				variant="secondary"
				size="medium"
				className={props.triggerClassName ?? "self-start rounded-full"}
			>
				{props.readMoreLabel}
			</Button>
			<Drawer size="lg" aria-label={props.title}>
				{({ close }) => (
					<div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-6">
						<CloseButton aria-label={props.closeLabel} onClick={close} className="self-start" />
						<h2 className="text-title-1-semibold tracking-tight text-text-primary">
							{props.title}
						</h2>
						<DescriptionBlocks blocks={props.blocks} />
					</div>
				)}
			</Drawer>
		</DrawerTrigger>
	)
}
