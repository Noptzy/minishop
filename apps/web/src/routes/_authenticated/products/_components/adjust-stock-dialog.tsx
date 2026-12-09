import { RiAddCircleLine, RiFileTextLine } from "@remixicon/react"
import { Button, Modal, ModalBody, ModalFooter, ModalHeader } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import { useAdjustStockForm } from "@web/routes/_authenticated/products/_hooks"
import type { TProduct } from "@web/routes/_authenticated/products/_schema"
import type { ReactElement } from "react"

type TAdjustStockDialogProps = {
	product: TProduct
	onClose: () => void
}

export function AdjustStockDialog(props: TAdjustStockDialogProps): ReactElement {
	const view = useAdjustStockForm(props.product)

	return (
		<Modal isOpen onOpenChange={props.onClose} size="md">
			<form noValidate onSubmit={view.submit} className="flex min-h-0 flex-col">
				<ModalHeader title={view.title} description={view.description} />
				<ModalBody>
					<div className="flex flex-col gap-4">
						<view.form.AppField name="delta">
							{(field) => (
								<field.FieldInput
									label={m.stock_field_delta()}
									icon={RiAddCircleLine}
									placeholder={m.stock_delta_placeholder()}
									inputMode="text"
									autoFocus
								/>
							)}
						</view.form.AppField>
						<view.form.AppField name="reason">
							{(field) => (
								<field.FieldInput
									label={m.stock_field_reason()}
									icon={RiFileTextLine}
									placeholder={m.stock_reason_placeholder()}
								/>
							)}
						</view.form.AppField>
					</div>
				</ModalBody>
				<ModalFooter>
					<Button type="button" variant="secondary" onClick={props.onClose}>
						{m.common_cancel()}
					</Button>
					<view.form.AppForm>
						<view.form.SubmitButton
							label={m.stock_adjust_submit()}
							pendingLabel={m.common_saving()}
						/>
					</view.form.AppForm>
				</ModalFooter>
			</form>
		</Modal>
	)
}
