import { Typography } from "@web/components/ui"
import { PhotoDropzone } from "@web/components/ui/form/photo-dropzone"
import { ACCEPTED_IMAGE_TYPES } from "@web/libs/image-upload"
import { m } from "@web/libs/paraglide"
import { ProductPendingPhotoTile } from "@web/routes/_authenticated/products/_components/product-pending-photo-tile"
import { ProductPhotoPreview } from "@web/routes/_authenticated/products/_components/product-photo-preview"
import { ProductPhotoTile } from "@web/routes/_authenticated/products/_components/product-photo-tile"
import { useProductPhotos } from "@web/routes/_authenticated/products/_hooks"
import type { ReactElement } from "react"

export function ProductPhotosField(): ReactElement {
	const view = useProductPhotos()

	return (
		<div className="flex flex-col gap-3">
			<div className="flex items-baseline justify-between gap-3">
				<Typography as="span" variant="label">
					{m.product_field_images()}
				</Typography>
				<Typography as="span" variant="caption" className="tabular-nums">
					{view.countLabel}
				</Typography>
			</div>
			{view.hasPhotos && <ProductPhotoPreview view={view} />}
			{!view.isEmpty && (
				<ul aria-label={m.product_photo_list()} className="flex flex-wrap items-start gap-3">
					{view.photos.map((photo) => (
						<ProductPhotoTile
							key={photo.url}
							photo={photo}
							onSelect={view.selectPhoto}
							onMove={view.movePhoto}
							onRemove={view.removePhoto}
						/>
					))}
					{view.pending.map((photo) => (
						<ProductPendingPhotoTile
							key={photo.id}
							photo={photo}
							onRetry={view.retryPhoto}
							onDiscard={view.discardPhoto}
						/>
					))}
				</ul>
			)}
			<PhotoDropzone
				title={view.isFull ? view.fullMessage : m.product_photos_drop_title()}
				hint={m.product_photos_drop_hint()}
				actionLabel={m.product_photos_drop_action()}
				acceptedTypes={ACCEPTED_IMAGE_TYPES}
				isCompact={!view.isEmpty}
				isDisabled={view.isFull}
				onFiles={view.addFiles}
			/>
			{view.error !== null && (
				<Typography variant="caption" className="text-text-error-primary">
					{view.error}
				</Typography>
			)}
		</div>
	)
}
