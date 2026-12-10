import { matchesAllWords } from "@web/components/layout/admin-search-filter"
import { AdminSearchItem } from "@web/components/layout/admin-search-item"
import { useAdminSearch } from "@web/components/layout/use-admin-search"
import { Modal } from "@web/components/ui/base/modal/modal"
import { SearchField } from "@web/components/ui/base/search-field/search-field"
import { m } from "@web/libs/paraglide"
import type { ReactElement } from "react"
import { Autocomplete, Header, Menu, MenuSection } from "react-aria-components"

export function AdminSearchDialog(): ReactElement {
	const view = useAdminSearch()

	return (
		<Modal
			isOpen={view.isOpen}
			onOpenChange={view.setOpen}
			size="md"
			aria-label={m.admin_search_label()}
			overlayClassName="items-start pt-[12vh]"
		>
			<div className="flex flex-col gap-2 p-3">
				<Autocomplete
					inputValue={view.query}
					onInputChange={view.setQuery}
					filter={matchesAllWords}
				>
					<SearchField
						aria-label={m.admin_search_label()}
						placeholder={m.admin_search_placeholder()}
						clearLabel={m.admin_search_close()}
						autoFocus
					/>
					<Menu
						aria-label={m.admin_search_label()}
						onAction={(key) => void view.choose(String(key))}
						className="flex max-h-96 flex-col gap-1 overflow-y-auto outline-none"
						renderEmptyState={() => (
							<p className="px-3 py-6 text-center text-body-regular text-text-tertiary">
								{m.admin_search_empty()}
							</p>
						)}
					>
						{view.groups.map((group) => (
							<MenuSection key={group.id} className="flex flex-col gap-1">
								<Header className="px-3 pt-2 text-caption-1-medium text-text-tertiary">
									{group.label}
								</Header>
								{group.items.map((item) => (
									<AdminSearchItem key={item.id} item={item} />
								))}
							</MenuSection>
						))}
					</Menu>
				</Autocomplete>
			</div>
		</Modal>
	)
}
