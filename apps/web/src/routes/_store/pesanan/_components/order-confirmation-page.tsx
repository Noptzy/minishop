import { RiCheckboxCircleFill, RiFileCopyLine, RiLinkM } from "@remixicon/react"
import { Link } from "@tanstack/react-router"
import { Button, TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import { OrderNextSteps } from "@web/routes/_store/pesanan/_components/order-next-steps"
import { useOrderConfirmation } from "@web/routes/_store/pesanan/_hooks/use-order-confirmation"
import type { ReactElement } from "react"

export function OrderConfirmationPage(): ReactElement {
	const view = useOrderConfirmation()

	return (
		<div className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-12 sm:px-6">
			<div className="flex flex-col items-start gap-4">
				<RiCheckboxCircleFill className="size-12 text-accent-600" aria-hidden />
				<Typography as="h1" variant={TYPOGRAPHY_VARIANT.title} className="text-3xl">
					{m.store_order_title()}
				</Typography>
				<Typography variant={TYPOGRAPHY_VARIANT.subTitle}>{m.store_order_description()}</Typography>
				<div className="flex w-full flex-col gap-3 rounded-2xl border border-border-button-default bg-background-primary-default px-5 py-4">
					<Typography variant={TYPOGRAPHY_VARIANT.caption}>{m.store_order_code_label()}</Typography>
					<span data-testid="order-code" className="break-all">
						<Typography
							variant={TYPOGRAPHY_VARIANT.title}
							className="font-mono text-xl tabular-nums"
						>
							{view.order.number}
						</Typography>
					</span>
					<div className="flex flex-wrap gap-2">
						<Button
							variant="secondary"
							size="small"
							leadingIcon={RiFileCopyLine}
							onClick={view.copyNumber}
						>
							{m.store_order_copy()}
						</Button>
						<Button variant="secondary" size="small" leadingIcon={RiLinkM} onClick={view.copyLink}>
							{m.store_order_copy_link()}
						</Button>
					</div>
				</div>
			</div>
			<OrderNextSteps steps={view.order.nextSteps} />
			<section className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-6">
				<Typography as="h2" variant={TYPOGRAPHY_VARIANT.section}>
					{m.store_order_items()}
				</Typography>
				<ul className="flex flex-col divide-y divide-separator-border">
					{view.order.items.map((item) => (
						<li key={item.id} className="flex items-center justify-between gap-4 py-3">
							<div className="flex min-w-0 flex-col">
								<Typography variant={TYPOGRAPHY_VARIANT.label} className="truncate">
									{item.name}
								</Typography>
								<Typography variant={TYPOGRAPHY_VARIANT.caption} className="tabular-nums">
									{item.quantityLabel} × {item.unitPriceLabel}
								</Typography>
							</div>
							<Typography variant={TYPOGRAPHY_VARIANT.label} className="tabular-nums">
								{item.subtotalLabel}
							</Typography>
						</li>
					))}
				</ul>
				<div className="flex items-center justify-between border-t border-separator-border pt-4">
					<Typography variant={TYPOGRAPHY_VARIANT.label}>{m.order_total_label()}</Typography>
					<Typography variant={TYPOGRAPHY_VARIANT.title} className="tabular-nums">
						{view.order.totalLabel}
					</Typography>
				</div>
			</section>
			<section className="flex flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-6">
				<Typography as="h2" variant={TYPOGRAPHY_VARIANT.section}>
					{m.store_order_recipient()}
				</Typography>
				<Typography variant={TYPOGRAPHY_VARIANT.label}>{view.order.customerName}</Typography>
				<Typography variant={TYPOGRAPHY_VARIANT.paragraph}>{view.order.customerPhone}</Typography>
				<Typography variant={TYPOGRAPHY_VARIANT.paragraph} className="whitespace-pre-line">
					{view.order.customerAddress}
				</Typography>
				<Typography variant={TYPOGRAPHY_VARIANT.caption}>{view.order.createdLabel}</Typography>
			</section>
			<Link
				to="/produk"
				search={{ page: 1, q: "", category: "all", sort: "createdAt:desc" }}
				className="inline-flex h-11 items-center self-start rounded-xl bg-accent-600 px-5 text-body-medium text-text-white hover:bg-accent-700"
			>
				{m.store_order_continue()}
			</Link>
		</div>
	)
}
