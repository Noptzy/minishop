import { Link } from "@tanstack/react-router"
import { RatingStars } from "@web/components/store/rating-stars"
import { TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import type { CSSProperties, ReactElement } from "react"

export type TMovingCard = {
	id: string
	productId: string
	quote: string
	author: string
	productName: string
	rating: number
}

type TMovingCardsProps = {
	cards: TMovingCard[]
	label: string
	durationSeconds?: number
}

const DEFAULT_DURATION_SECONDS = 70

function Card(props: { card: TMovingCard; isDuplicate: boolean }): ReactElement {
	return (
		<li
			aria-hidden={props.isDuplicate}
			className="flex w-80 shrink-0 flex-col gap-4 rounded-2xl border border-border-button-default bg-background-primary-default p-5"
		>
			<RatingStars
				value={props.card.rating}
				label={m.store_rating_label({ rating: String(props.card.rating) })}
			/>
			<Typography variant={TYPOGRAPHY_VARIANT.paragraph} className="line-clamp-4 text-text-primary">
				{props.card.quote}
			</Typography>
			<div className="mt-auto flex flex-col gap-0.5">
				<Typography variant={TYPOGRAPHY_VARIANT.label}>{props.card.author}</Typography>
				<Link
					to="/produk/$productId"
					params={{ productId: props.card.productId }}
					tabIndex={props.isDuplicate ? -1 : 0}
					className="truncate text-caption-1-regular text-text-tertiary outline-none hover:underline focus-visible:ring-2 focus-visible:ring-border-focus-ring"
				>
					{props.card.productName}
				</Link>
			</div>
		</li>
	)
}

export function MovingCards(props: TMovingCardsProps): ReactElement {
	const style = {
		"--store-marquee-duration": `${props.durationSeconds ?? DEFAULT_DURATION_SECONDS}s`,
	} as CSSProperties

	return (
		<section
			aria-label={props.label}
			className="store-marquee store-marquee-fade overflow-hidden"
			style={style}
		>
			<ul className="store-marquee-track flex w-max gap-4 py-2">
				{props.cards.map((card) => (
					<Card key={card.id} card={card} isDuplicate={false} />
				))}
				{props.cards.map((card) => (
					<Card key={`copy-${card.id}`} card={card} isDuplicate />
				))}
			</ul>
		</section>
	)
}
