import { m } from "@web/libs/paraglide"
import {
	matchPricePreset,
	PRICE_PRESETS,
	RATING_THRESHOLDS,
	type TPriceRange,
} from "@web/libs/storefront"
import { formatCompactRupiah } from "@web/utils"

export const ALL_RATINGS = "all"

export type TFilterOption = { id: string; label: string }

export type TPriceOption = { id: string; label: string; range: TPriceRange }

export function toPriceLabel(range: TPriceRange): string {
	if (range.min !== undefined && range.max !== undefined) {
		return m.store_filter_price_between({
			min: formatCompactRupiah(range.min),
			max: formatCompactRupiah(range.max),
		})
	}
	if (range.max !== undefined) {
		return m.store_filter_price_under({ max: formatCompactRupiah(range.max) })
	}
	if (range.min !== undefined) {
		return m.store_filter_price_over({ min: formatCompactRupiah(range.min) })
	}
	return m.store_filter_price()
}

export function toPriceOptions(): TPriceOption[] {
	return PRICE_PRESETS.map((preset) => {
		const range = {
			min: "min" in preset ? preset.min : undefined,
			max: "max" in preset ? preset.max : undefined,
		}
		return { id: preset.id, label: toPriceLabel(range), range }
	})
}

export function toRatingOptions(): TFilterOption[] {
	return [
		{ id: ALL_RATINGS, label: m.store_filter_rating_all() },
		...RATING_THRESHOLDS.map((rating) => ({
			id: String(rating),
			label: m.store_filter_rating_up({ rating }),
		})),
	]
}

export function toRatingValue(rating: number | undefined): string {
	return rating === undefined ? ALL_RATINGS : String(rating)
}

export function fromRatingValue(value: string): number | undefined {
	const rating = RATING_THRESHOLDS.find((threshold) => String(threshold) === value)
	return rating
}

export function toRatingPillLabel(rating: number | undefined): string {
	return rating === undefined ? m.store_filter_rating() : m.store_filter_rating_pill({ rating })
}

export function toPricePillLabel(range: TPriceRange): string {
	return range.min === undefined && range.max === undefined
		? m.store_filter_price()
		: toPriceLabel(range)
}

export function selectedPresetId(range: TPriceRange): string | undefined {
	return matchPricePreset(range)?.id
}
