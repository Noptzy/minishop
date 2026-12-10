import { RiArrowDownLine, RiArrowRightLine, RiArrowUpLine } from "@remixicon/react"
import { Chip } from "@web/components/ui/base/badges/chip"
import type { ReactElement } from "react"
import { match } from "ts-pattern"

export type TDeltaDirection = "up" | "down" | "flat" | "new"

type TDeltaChipProps = {
	direction: TDeltaDirection
	label: string
}

export function DeltaChip(props: TDeltaChipProps): ReactElement {
	return match(props.direction)
		.with("up", () => (
			<Chip color="lime" variant="caption" className="gap-0.5">
				<RiArrowUpLine className="size-3.5" aria-hidden />
				{props.label}
			</Chip>
		))
		.with("down", () => (
			<Chip color="rose" variant="caption" className="gap-0.5">
				<RiArrowDownLine className="size-3.5" aria-hidden />
				{props.label}
			</Chip>
		))
		.with("flat", () => (
			<Chip color="neutral" variant="caption" className="gap-0.5">
				<RiArrowRightLine className="size-3.5" aria-hidden />
				{props.label}
			</Chip>
		))
		.with("new", () => (
			<Chip color="blue" variant="caption">
				{props.label}
			</Chip>
		))
		.exhaustive()
}
