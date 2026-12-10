import { RiArrowGoBackLine, RiDeleteBinLine, RiEditLine, RiStackLine } from "@remixicon/react"
import { Button, Guard } from "@web/components/ui"
import { RowActions } from "@web/components/ui/data-table"
import { PERMISSIONS } from "@web/libs/auth"
import { m } from "@web/libs/paraglide"
import type { TProductRow } from "@web/routes/_authenticated/products/_hooks"
import type { ReactElement } from "react"

type TProductRowActionsProps = {
	row: TProductRow
	onEdit: (row: TProductRow) => void
	onAdjust: (row: TProductRow) => void
	onRemove: (row: TProductRow) => void
	onRestore: (row: TProductRow) => void
}

export function ProductRowActions(props: TProductRowActionsProps): ReactElement {
	return (
		<RowActions>
			{!props.row.isDeleted && (
				<>
					<Guard permissions={[PERMISSIONS.products.adjustStock]}>
						<Button
							variant="ghost"
							size="small"
							iconOnly
							leadingIcon={RiStackLine}
							aria-label={m.product_action_adjust({ name: props.row.name })}
							onClick={() => props.onAdjust(props.row)}
						/>
					</Guard>
					<Guard permissions={[PERMISSIONS.products.update]}>
						<Button
							variant="ghost"
							size="small"
							iconOnly
							leadingIcon={RiEditLine}
							aria-label={m.product_action_edit({ name: props.row.name })}
							onClick={() => props.onEdit(props.row)}
						/>
					</Guard>
					<Guard permissions={[PERMISSIONS.products.delete]}>
						<Button
							variant="ghost"
							size="small"
							iconOnly
							leadingIcon={RiDeleteBinLine}
							aria-label={m.product_action_delete({ name: props.row.name })}
							onClick={() => props.onRemove(props.row)}
						/>
					</Guard>
				</>
			)}
			{props.row.isDeleted && (
				<Guard permissions={[PERMISSIONS.products.restore]}>
					<Button
						variant="secondary"
						size="small"
						leadingIcon={RiArrowGoBackLine}
						onClick={() => props.onRestore(props.row)}
					>
						{m.product_action_restore()}
					</Button>
				</Guard>
			)}
		</RowActions>
	)
}
