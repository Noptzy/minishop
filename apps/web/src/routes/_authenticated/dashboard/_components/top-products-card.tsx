import { RiArrowRightSLine, RiTrophyLine } from "@remixicon/react"
import { Link } from "@tanstack/react-router"
import { CardEmpty, CardHeadline, ChartCard } from "@web/components/ui"
import { BarList, type TBarListRow } from "@web/components/ui/charts"
import {
	TOP_TAB,
	useTopProducts,
} from "@web/routes/_authenticated/dashboard/_hooks/use-top-products"
import type { ReactElement } from "react"
import { Tab, TabList, TabPanel, Tabs } from "react-aria-components"

function ProductLink(row: TBarListRow): ReactElement {
	return (
		<Link
			to="/products/$productId"
			params={{ productId: row.id }}
			className="rounded-sm outline-none after:absolute after:inset-0 after:rounded-xl after:content-[''] hover:underline focus-visible:after:ring-2 focus-visible:after:ring-border-focus-ring"
		>
			{row.label}
		</Link>
	)
}

const TAB =
	"flex h-7 cursor-pointer items-center rounded-full px-3 text-body-2-medium text-text-secondary outline-none transition-colors duration-150 hover:text-text-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring data-[selected]:bg-background-secondary-default data-[selected]:text-text-primary"

export function TopProductsCard(): ReactElement {
	const view = useTopProducts()

	return (
		<ChartCard
			icon={RiTrophyLine}
			label={view.title}
			caption={view.caption}
			headline={<CardHeadline value={view.leaderName} />}
		>
			{view.isEmpty && <CardEmpty description={view.emptyDescription} />}
			{!view.isEmpty && (
				<Tabs className="flex flex-1 flex-col" defaultSelectedKey={TOP_TAB.revenue}>
					<TabList
						aria-label={view.tabsLabel}
						className="inline-flex self-start rounded-full bg-background-primary-default p-1 shadow-card"
					>
						{view.tabs.map((tab) => (
							<Tab key={tab.id} id={tab.id} className={TAB}>
								{tab.label}
							</Tab>
						))}
					</TabList>
					<TabPanel id={TOP_TAB.revenue} className="mt-3 outline-none">
						<BarList rows={view.byRevenue} label={view.title} renderLabel={ProductLink} />
					</TabPanel>
					<TabPanel id={TOP_TAB.units} className="mt-3 outline-none">
						<BarList rows={view.byUnits} label={view.title} renderLabel={ProductLink} />
					</TabPanel>
					<Link
						to="/products"
						className="mt-auto flex h-8 items-center justify-center gap-1 rounded-full bg-background-primary-default pt-0 text-body-2-medium text-text-primary shadow-card outline-none transition-colors duration-150 hover:bg-background-primary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring"
					>
						{view.allLabel}
						<RiArrowRightSLine className="size-4" aria-hidden />
					</Link>
				</Tabs>
			)}
		</ChartCard>
	)
}
