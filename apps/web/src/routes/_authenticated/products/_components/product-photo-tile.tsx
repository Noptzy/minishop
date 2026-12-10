import { RiArrowLeftSLine, RiArrowRightSLine, RiDeleteBinLine, RiStarFill } from "@remixicon/react"
import { Button } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import type { TPhotoView } from "@web/routes/_authenticated/products/_schema"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

type TProductPhotoTileProps = {
	photo: TPhotoView
	onSelect: (url: string) => void
	onMove: (url: string, direction: -1 | 1) => void
	onRemove: (url: string) => void
}

export function ProductPhotoTile(props: TProductPhotoTileProps): ReactElement {
	const photo = props.photo
	const selectLabel = photo.isCover
		? m.product_photo_select_cover({ position: photo.position })
		: m.product_photo_select({ position: photo.position })

	return (
		<li className="flex w-28 flex-col gap-1.5">
			<button
				type="button"
				onClick={() => props.onSelect(photo.url)}
				aria-label={selectLabel}
				aria-current={photo.isActive}
				className={cx(
					"relative block size-28 overflow-hidden rounded-xl border-2 outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
					photo.isActive && "border-accent-600",
					!photo.isActive && "border-transparent opacity-75 hover:opacity-100",
				)}
			>
				<img
					src={photo.url}
					alt=""
					width={112}
					height={112}
					loading="lazy"
					className="size-full object-cover"
				/>
				{photo.isCover && (
					<RiStarFill
						className="absolute start-1.5 top-1.5 size-4 text-accent-500 drop-shadow"
						aria-hidden
					/>
				)}
			</button>
			<div className="flex items-center justify-between">
				<Button
					variant="ghost"
					size="small"
					iconOnly
					leadingIcon={RiArrowLeftSLine}
					aria-label={m.product_photo_move_back({ position: photo.position })}
					disabled={!photo.canMoveBack}
					onClick={() => props.onMove(photo.url, -1)}
				/>
				<Button
					variant="ghost"
					size="small"
					iconOnly
					leadingIcon={RiDeleteBinLine}
					aria-label={m.product_photo_remove({ position: photo.position })}
					onClick={() => props.onRemove(photo.url)}
				/>
				<Button
					variant="ghost"
					size="small"
					iconOnly
					leadingIcon={RiArrowRightSLine}
					aria-label={m.product_photo_move_forward({ position: photo.position })}
					disabled={!photo.canMoveForward}
					onClick={() => props.onMove(photo.url, 1)}
				/>
			</div>
		</li>
	)
}
