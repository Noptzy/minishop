import { RiCloseLine, RiErrorWarningLine, RiRefreshLine } from "@remixicon/react"
import { Button } from "@web/components/ui"
import { ProgressBar } from "@web/components/ui/base/progress/progress"
import { m } from "@web/libs/paraglide"
import type { TPendingPhotoView } from "@web/routes/_authenticated/products/_schema"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

type TProductPendingPhotoTileProps = {
	photo: TPendingPhotoView
	onRetry: (id: string) => void
	onDiscard: (id: string) => void
}

export function ProductPendingPhotoTile(props: TProductPendingPhotoTileProps): ReactElement {
	const photo = props.photo

	return (
		<li className="flex w-28 flex-col gap-1.5">
			<div className="relative size-28 overflow-hidden rounded-xl bg-background-secondary-default">
				<img
					src={photo.previewUrl}
					alt={m.product_photo_pending_alt({ name: photo.name })}
					width={112}
					height={112}
					className={cx("size-full object-cover", !photo.isFailed && "opacity-60")}
				/>
				{photo.isFailed && (
					<div className="absolute inset-0 flex items-center justify-center bg-background-primary-default/70">
						<RiErrorWarningLine className="size-6 text-foreground-icon-error" aria-hidden />
					</div>
				)}
			</div>
			{!photo.isFailed && (
				<ProgressBar
					aria-label={photo.label}
					size="sm"
					value={photo.progress}
					isIndeterminate={!photo.isUploading}
				/>
			)}
			<p
				role={photo.isFailed ? "alert" : undefined}
				className={cx(
					"text-caption-1-medium tabular-nums",
					photo.isFailed && "text-text-error-primary",
					!photo.isFailed && "text-text-secondary",
				)}
			>
				{photo.isFailed ? photo.failureMessage : photo.label}
			</p>
			<div className="flex items-center justify-between">
				{photo.isFailed && (
					<Button
						variant="ghost"
						size="small"
						iconOnly
						leadingIcon={RiRefreshLine}
						aria-label={m.product_photo_retry({ name: photo.name })}
						onClick={() => props.onRetry(photo.id)}
					/>
				)}
				<Button
					variant="ghost"
					size="small"
					iconOnly
					leadingIcon={RiCloseLine}
					aria-label={
						photo.isFailed
							? m.product_photo_discard({ name: photo.name })
							: m.product_photo_cancel({ name: photo.name })
					}
					onClick={() => props.onDiscard(photo.id)}
				/>
			</div>
		</li>
	)
}
