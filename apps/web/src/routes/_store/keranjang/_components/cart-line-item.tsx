import { RiAlertLine, RiDeleteBinLine, RiImageLine } from "@remixicon/react"
import { Link } from "@tanstack/react-router"
import { QuantityStepper } from "@web/components/store"
import { Button, Skeleton, TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import { LINE_STATUS, type TCartLine } from "@web/routes/_store/keranjang/_hooks"
import type { ReactElement } from "react"

type TCartLineItemProps = {
	line: TCartLine
	onQuantity: (line: TCartLine, quantity: number) => void
	onFit: (line: TCartLine) => void
	onRemove: (line: TCartLine) => void
}

export function CartLineItem(props: TCartLineItemProps): ReactElement {
	const line = props.line

	if (line.status === LINE_STATUS.loading) {
		return <Skeleton className="h-28 w-full rounded-2xl" />
	}

	return (
		<li className="flex flex-col gap-3 py-5">
			<div className="flex gap-4">
				<div className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-background-secondary-default">
					{line.imageUrl && (
						<img
							src={line.imageUrl}
							alt=""
							width={96}
							height={96}
							loading="lazy"
							className="size-full object-cover"
						/>
					)}
					{!line.imageUrl && (
						<RiImageLine className="size-6 text-foreground-icon-tertiary" aria-hidden />
					)}
				</div>
				<div className="flex min-w-0 flex-1 flex-col gap-2">
					<div className="flex items-start justify-between gap-3">
						{line.status === LINE_STATUS.ready && (
							<Link
								to="/produk/$productId"
								params={{ productId: line.productId }}
								className="line-clamp-2 text-body-medium text-text-primary hover:underline"
							>
								{line.name}
							</Link>
						)}
						{line.status === LINE_STATUS.missing && (
							<Typography variant={TYPOGRAPHY_VARIANT.label}>
								{m.store_cart_missing_name()}
							</Typography>
						)}
						<Button
							variant="ghost"
							size="small"
							iconOnly
							leadingIcon={RiDeleteBinLine}
							aria-label={m.store_cart_remove({ name: line.name })}
							onClick={() => props.onRemove(line)}
						/>
					</div>
					{line.status === LINE_STATUS.ready && (
						<div className="flex flex-wrap items-center justify-between gap-3">
							<div className="flex flex-col">
								<Typography variant={TYPOGRAPHY_VARIANT.caption} className="tabular-nums">
									{line.unitPriceLabel}
								</Typography>
								<Typography variant={TYPOGRAPHY_VARIANT.section} className="tabular-nums">
									{line.subtotalLabel}
								</Typography>
							</div>
							<QuantityStepper
								value={line.quantity}
								max={line.stock}
								onChange={(next) => props.onQuantity(line, next)}
								name={line.name}
							/>
						</div>
					)}
				</div>
			</div>
			{line.issue && (
				<div
					role="alert"
					className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-background-tertiary-error px-4 py-3"
				>
					<span className="flex items-center gap-2 text-body-medium text-text-error-primary">
						<RiAlertLine className="size-5 shrink-0" aria-hidden />
						{line.issue}
					</span>
					{line.status === LINE_STATUS.ready && line.stock > 0 && (
						<Button variant="secondary" size="small" onClick={() => props.onFit(line)}>
							{m.store_cart_fit()}
						</Button>
					)}
				</div>
			)}
		</li>
	)
}
