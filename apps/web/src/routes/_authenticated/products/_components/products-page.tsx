import { RiAddLine, RiBox3Line } from "@remixicon/react"
import { PageHeader } from "@web/components/layout"
import { Button, Guard, ListCard } from "@web/components/ui"
import { PERMISSIONS } from "@web/libs/auth"
import { m } from "@web/libs/paraglide"
import { ProductDialogs } from "@web/routes/_authenticated/products/_components/product-dialogs"
import { ProductFilters } from "@web/routes/_authenticated/products/_components/product-filters"
import { ProductsPagination } from "@web/routes/_authenticated/products/_components/products-pagination"
import { ProductsTable } from "@web/routes/_authenticated/products/_components/products-table"
import { openCreateProduct } from "@web/routes/_authenticated/products/_stores"
import type { ReactElement } from "react"

export function ProductsPage(): ReactElement {
	return (
		<Guard permissions={[PERMISSIONS.products.list]}>
			<div className="flex flex-col gap-6">
				<PageHeader
					title={m.products_title()}
					description={m.products_description()}
					action={
						<Guard permissions={[PERMISSIONS.products.create]}>
							<Button leadingIcon={RiAddLine} onClick={openCreateProduct}>
								{m.products_create()}
							</Button>
						</Guard>
					}
				/>
				<ListCard
					title={m.products_list_title()}
					icon={RiBox3Line}
					description={m.products_list_description()}
					filters={<ProductFilters />}
					footer={<ProductsPagination />}
				>
					<ProductsTable />
				</ListCard>
				<ProductDialogs />
			</div>
		</Guard>
	)
}
