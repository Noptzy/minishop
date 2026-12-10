import { Link } from "@tanstack/react-router"
import { m } from "@web/libs/paraglide"
import type { TMarqueeWord } from "@web/routes/_store/_hooks/to-home"
import type { CSSProperties, ReactElement } from "react"

type THomeMarqueeProps = {
	words: TMarqueeWord[]
}

const DURATION_SECONDS = 60

function Word(props: { word: TMarqueeWord; isDuplicate: boolean }): ReactElement {
	return (
		<li aria-hidden={props.isDuplicate} className="shrink-0">
			<Link
				to="/produk"
				search={{ page: 1, q: "", category: props.word.slug, sort: "createdAt:desc" }}
				tabIndex={props.isDuplicate ? -1 : 0}
				className="block rounded-2xl px-2 text-display-1-semibold tracking-tighter text-text-tertiary/50 outline-none transition-colors hover:text-text-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring sm:text-large-title-semibold"
			>
				{props.word.name}
			</Link>
		</li>
	)
}

export function HomeMarquee(props: THomeMarqueeProps): ReactElement {
	const style = { "--store-marquee-duration": `${DURATION_SECONDS}s` } as CSSProperties

	return (
		<section
			aria-label={m.store_marquee_label()}
			className="store-marquee store-marquee-fade overflow-hidden py-10"
			style={style}
		>
			<ul className="store-marquee-track flex w-max gap-10">
				{props.words.map((word) => (
					<Word key={word.key} word={word} isDuplicate={false} />
				))}
				{props.words.map((word) => (
					<Word key={`copy-${word.key}`} word={word} isDuplicate />
				))}
			</ul>
		</section>
	)
}
