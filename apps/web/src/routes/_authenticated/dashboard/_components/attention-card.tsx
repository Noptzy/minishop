import {
	RiAlarmWarningLine,
	RiCheckboxCircleLine,
	RiCloseCircleFill,
	RiErrorWarningFill,
	RiStackLine,
} from "@remixicon/react"
import { Link } from "@tanstack/react-router"
import { CardEmpty, CardHeadline, ChartCard, Guard } from "@web/components/ui"
import { PERMISSIONS } from "@web/libs/auth"
import { useAttention } from "@web/routes/_authenticated/dashboard/_hooks/use-attention"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

export function AttentionCard(): ReactElement {
	const view = useAttention()

	return (
		<ChartCard
			icon={RiAlarmWarningLine}
			label={view.title}
			caption={view.caption}
			headline={
				<CardHeadline value={view.countLabel}>
					{view.outLabel && (
						<span className="rounded-md bg-status-rose-background px-1.5 py-0.5 text-caption-1-medium text-status-rose-text">
							{view.outLabel}
						</span>
					)}
				</CardHeadline>
			}
		>
			{view.isEmpty && (
				<CardEmpty description={view.emptyDescription} icon={RiCheckboxCircleLine} />
			)}
			{!view.isEmpty && (
				<ul className="flex flex-1 flex-col gap-2 xl:max-h-[300px] xl:overflow-y-auto xl:pe-1">
					{view.items.map((item) => (
						<li
							key={item.id}
							className="flex items-center gap-3 rounded-2xl bg-background-primary-default p-2.5 shadow-card"
						>
							<span className="relative shrink-0">
								<span className="block size-10 overflow-hidden rounded-xl bg-background-tertiary-default">
									{item.imageUrl && (
										<img
											src={item.imageUrl}
											alt=""
											loading="lazy"
											className="size-full object-cover"
										/>
									)}
								</span>
								<span
									className={cx(
										"absolute -end-1 -bottom-1 flex size-5 items-center justify-center rounded-full ring-2 ring-background-primary-default",
										item.isOut &&
											"bg-notification-error-background text-notification-error-foreground",
										!item.isOut && "bg-status-yellow-background text-status-yellow-text",
									)}
								>
									{item.isOut && <RiCloseCircleFill className="size-3" aria-hidden />}
									{!item.isOut && <RiErrorWarningFill className="size-3" aria-hidden />}
								</span>
							</span>
							<span className="flex min-w-0 flex-1 flex-col">
								<Link
									to="/products/$productId"
									params={{ productId: item.id }}
									className="truncate rounded-sm text-body-medium text-text-primary outline-none underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-border-focus-ring"
								>
									{item.name}
								</Link>
								<span className="truncate text-body-2-regular text-text-secondary">
									<span
										className={cx(
											"font-medium",
											item.isOut && "text-status-rose-text",
											!item.isOut && "text-status-yellow-text",
										)}
									>
										{item.status}
									</span>
									{` · ${item.note}`}
								</span>
							</span>
							<Guard permissions={[PERMISSIONS.products.adjustStock]}>
								<button
									type="button"
									onClick={() => view.adjust(item.product)}
									aria-label={item.actionLabel}
									className="flex h-8 shrink-0 items-center rounded-lg bg-button-ghost-background px-2 text-body-2-medium text-button-ghost-foreground outline-none transition-colors duration-150 hover:bg-button-ghost-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring sm:px-2.5"
								>
									<RiStackLine className="size-4 sm:hidden" aria-hidden />
									<span className="hidden sm:inline">{view.actionText}</span>
								</button>
							</Guard>
						</li>
					))}
				</ul>
			)}
		</ChartCard>
	)
}
