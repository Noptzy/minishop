import { RiImageAddLine } from "@remixicon/react"
import { buttonStyles } from "@web/components/ui/base/buttons/button"
import { dropItemsToFiles } from "@web/components/ui/form/drop-items-to-files"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"
import { Button, DropZone, FileTrigger, Text } from "react-aria-components"

type TPhotoDropzoneProps = {
	title: string
	hint: string
	actionLabel: string
	acceptedTypes: string[]
	isCompact?: boolean
	isDisabled?: boolean
	onFiles: (files: File[]) => void
}

export function PhotoDropzone(props: TPhotoDropzoneProps): ReactElement {
	return (
		<DropZone
			isDisabled={props.isDisabled}
			onDrop={async (event) => props.onFiles(await dropItemsToFiles(event.items))}
			className={({ isDropTarget, isFocusVisible }) =>
				cx(
					"flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 text-center transition-colors duration-200",
					props.isCompact ? "py-4" : "py-8",
					isDropTarget && "border-border-button-active bg-background-secondary-hover",
					!isDropTarget && "border-border-checkbox-default bg-background-secondary-default",
					isFocusVisible && "ring-2 ring-border-focus-ring ring-offset-2",
					props.isDisabled && "opacity-60",
				)
			}
		>
			<RiImageAddLine className="size-6 text-foreground-icon-secondary" aria-hidden />
			<Text slot="label" className="text-body-medium text-text-primary">
				{props.title}
			</Text>
			<Text className="text-body-2-regular text-text-tertiary">{props.hint}</Text>
			<FileTrigger
				acceptedFileTypes={props.acceptedTypes}
				allowsMultiple
				onSelect={(files) => props.onFiles(Array.from(files ?? []))}
			>
				<Button
					isDisabled={props.isDisabled}
					className={cx(
						buttonStyles.base,
						buttonStyles.size.small,
						buttonStyles.variant.secondary,
						"mt-1",
					)}
				>
					{props.actionLabel}
				</Button>
			</FileTrigger>
		</DropZone>
	)
}
