import { Select, SelectItem } from "@web/components/ui/base/select/select"
import { toPageSize } from "@web/components/ui/data-table/selection-keys"
import { PAGE_SIZE_OPTIONS, type TPageSize } from "@web/libs/constant"
import { m } from "@web/libs/paraglide"
import type { ReactElement } from "react"

type TPageSizeSelectProps = {
	value: TPageSize
	onChange: (pageSize: TPageSize) => void
}

export function PageSizeSelect(props: TPageSizeSelectProps): ReactElement {
	return (
		<Select
			aria-label={m.list_page_size()}
			size="sm"
			value={String(props.value)}
			onChange={(key) => props.onChange(toPageSize(key))}
		>
			{PAGE_SIZE_OPTIONS.map((size) => (
				<SelectItem key={size} id={String(size)} textValue={m.list_page_size_option({ size })}>
					{m.list_page_size_option({ size })}
				</SelectItem>
			))}
		</Select>
	)
}
