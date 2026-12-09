import { RiArrowLeftSLine, RiArrowRightSLine } from "@remixicon/react"
import { Button } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import type { TProductPhotosView } from "@web/routes/_authenticated/products/_hooks"
import type { ReactElement } from "react"

type TProductPhotoPreviewProps = { view: TProductPhotosView }

export function ProductPhotoPreview(props: TProductPhotoPreviewProps): ReactElement {
	const photo = props.view.activePhoto

	return (
		<div className="relative flex h-64 items-center justify-center overflow-hidden rounded-2xl bg-background-secondary-default">
			{photo !== null && (
				<img
					key={photo.url}
					src={photo.url}
					alt={m.product_photo_preview_alt({
						position: photo.position,
						total: props.view.photos.length,
					})}
					width={640}
					height={256}
					className="size-full object-contain"
				/>
			)}
			{photo?.isCover && (
				<span className="absolute start-3 top-3 rounded-md bg-background-primary-default px-2 py-1 text-caption-1-medium text-text-primary">
					{m.product_photo_cover()}
				</span>
			)}
			{props.view.photos.length > 1 && (
				<>
					<Button
						variant="secondary"
						size="small"
						iconOnly
						leadingIcon={RiArrowLeftSLine}
						aria-label={m.product_photo_previous()}
						disabled={!props.view.canStepBack}
						onClick={() => props.view.stepPreview(-1)}
						className="absolute start-3 top-1/2 -translate-y-1/2"
					/>
					<Button
						variant="secondary"
						size="small"
						iconOnly
						leadingIcon={RiArrowRightSLine}
						aria-label={m.product_photo_next()}
						disabled={!props.view.canStepForward}
						onClick={() => props.view.stepPreview(1)}
						className="absolute end-3 top-1/2 -translate-y-1/2"
					/>
					<span className="absolute end-3 bottom-3 rounded-md bg-background-primary-default px-2 py-1 text-caption-1-medium tabular-nums text-text-primary">
						{props.view.positionLabel}
					</span>
				</>
			)}
		</div>
	)
}
