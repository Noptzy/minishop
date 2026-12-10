import {
	RiArrowGoBackLine,
	RiDeleteBinLine,
	RiEditLine,
	RiExternalLinkLine,
	RiStackLine,
} from "@remixicon/react"
import { Link } from "@tanstack/react-router"
import { Button, Guard } from "@web/components/ui"
import { buttonStyles } from "@web/components/ui/base/buttons/button"
import { PERMISSIONS } from "@web/libs/auth"
import type { useProductDetail } from "@web/routes/_authenticated/products/_hooks"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

type TProductDetailActionsProps = {
	view: ReturnType<typeof useProductDetail>
}

export function ProductDetailActions(props: TProductDetailActionsProps): ReactElement {
	const view = props.view

	if (view.header.isDeleted) {
		return (
			<div className="flex shrink-0 flex-wrap gap-2">
				<Guard permissions={[PERMISSIONS.products.restore]}>
					<Button leadingIcon={RiArrowGoBackLine} onClick={view.restore} className="rounded-xl">
						{view.restoreLabel}
					</Button>
				</Guard>
			</div>
		)
	}

	return (
		<div className="flex shrink-0 flex-wrap gap-2">
			<Link
				to="/produk/$productId"
				params={{ productId: view.header.id }}
				target="_blank"
				className={cx(
					buttonStyles.base,
					buttonStyles.size.medium,
					buttonStyles.variant.secondary,
					"rounded-xl",
				)}
			>
				<RiExternalLinkLine className="size-[18px] text-foreground-icon-secondary" aria-hidden />
				<span className={buttonStyles.label.medium}>{view.storeLabel}</span>
			</Link>
			<Guard permissions={[PERMISSIONS.products.adjustStock]}>
				<Button
					variant="secondary"
					leadingIcon={RiStackLine}
					onClick={view.adjust}
					className="rounded-xl"
				>
					{view.adjustLabel}
				</Button>
			</Guard>
			<Guard permissions={[PERMISSIONS.products.update]}>
				<Button leadingIcon={RiEditLine} onClick={view.edit} className="rounded-xl">
					{view.editLabel}
				</Button>
			</Guard>
			<Guard permissions={[PERMISSIONS.products.delete]}>
				<Button
					variant="secondary"
					iconOnly
					leadingIcon={RiDeleteBinLine}
					aria-label={view.removeLabel}
					onClick={view.remove}
					className="rounded-xl text-text-error-primary"
				/>
			</Guard>
		</div>
	)
}
