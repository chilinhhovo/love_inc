<!-- The question, then the project: what Love, Inc. is, what it asks for, where to go next. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import Headline from '../Headline.svelte';
	import { REPO_URL } from '#lib/config.ts';
	import { ending, protections } from '#lib/story/script.ts';
	import { story } from '#lib/story/state.svelte.ts';
	import { charterPng, charterSvg, charterText } from '#lib/story/charter.ts';
	import { copyText, download, downloadBlob } from '#lib/utils/download.ts';

	let { onrestart }: { onrestart: () => void } = $props();

	let status = $state('');

	async function savePng() {
		try {
			downloadBlob('this-is-not-yours-charter.png', await charterPng(story));
			status = 'Saved as an image.';
		} catch {
			download('this-is-not-yours-charter.svg', charterSvg(story), 'image/svg+xml');
			status = 'Saved as a vector image.';
		}
	}
	async function share() {
		const text = charterText(story);
		if (navigator.share) {
			try {
				await navigator.share({ title: 'Who should own an artificial relationship?', text });
				status = 'Shared.';
				return;
			} catch {
				/* cancelled: fall through to copy */
			}
		}
		status = (await copyText(text)) ? 'Copied.' : 'Could not copy. Try downloading instead.';
	}

	const links = [
		{ href: resolve('/(resources)/charter'), title: 'The charter', note: 'Four protections, written as articles.' },
		{ href: resolve('/(resources)/methodology'), title: 'Methodology', note: 'How to assess real companion products.' },
		{ href: resolve('/(resources)/toolkit'), title: 'Exhibition toolkit', note: 'Script, posters, guide and prompts.' },
		{ href: resolve('/(resources)/reading'), title: 'Further reading', note: 'Books, reports and regulation.' },
		{ href: REPO_URL || resolve('/(resources)/about'), title: REPO_URL ? 'Source code' : 'About', note: REPO_URL ? 'Open source, free to adapt.' : 'Intent, safeguards and source.', external: !!REPO_URL }
	];
</script>

<section class="question" aria-labelledby="end-h">
	<Headline id="end-h" tag="h2" lines={ending.question} class="hl" />
</section>

<section class="about" id="about" aria-labelledby="about-h">
	<div class="grid">
		<h2 id="about-h" class="mark">LOVE,<br />INC.</h2>
		<div class="copy">
			{#each ending.about as p, i (i)}<p class:lead={i === 0}>{p}</p>{/each}
			<p class="campaign">{ending.campaign}</p>
		</div>
	</div>

	<ol class="charter" aria-label="The four protections">
		{#each protections as p, i (p.id)}
			{@const yes = story.protections.includes(p.id)}
			<li class:yes>
				<span class="n">{String(i + 1).padStart(2, '0')}</span>
				<span class="t">{p.title}</span>
				<span class="d">{p.text}</span>
				{#if yes}<span class="tag">You switched this on</span>{/if}
			</li>
		{/each}
	</ol>

	<div class="actions">
		<button class="go" onclick={savePng}>Download your charter</button>
		<button class="go ghost" onclick={share}>Share</button>
		<p class="fine" aria-live="polite">{status || 'Made in this browser. Nothing is uploaded.'}</p>
	</div>
</section>

<section class="more" aria-label="Resources">
	<ul>
		{#each links as l (l.title)}
			<li>
				<a href={l.href} target={l.external ? '_blank' : undefined} rel={l.external ? 'noopener noreferrer' : undefined}>
					<span class="t">{l.title}</span>
					<span class="n">{l.note}</span>
					<span class="arrow" aria-hidden="true">→</span>
				</a>
			</li>
		{/each}
	</ul>
	<div class="end">
		<button class="go" onclick={onrestart}>Begin again</button>
		<p class="fine">Love, Inc. is fictional. It illustrates possible risks and does not describe any specific company.</p>
	</div>
</section>

<style>
	.question {
		min-height: 100svh;
		background: var(--black);
		color: var(--white);
		display: grid;
		align-content: center;
		padding: 4rem var(--gutter);
	}
	.question :global(.hl) {
		--size: min(11vw, 24svh);
	}
	.question :global(.hl .line:last-child .ch:last-child) {
		color: var(--red);
	}

	.about {
		background: var(--white);
		color: var(--black);
		padding: clamp(3rem, 8vw, 7rem) var(--gutter);
		display: grid;
		gap: clamp(2.5rem, 6vw, 5rem);
	}
	.grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr);
		gap: var(--gutter);
		border-top: 3px solid var(--black);
		padding-top: 1rem;
	}
	.mark {
		font-size: clamp(4rem, 13vw, 13rem);
		font-weight: 900;
		font-stretch: 70%;
		line-height: 0.8;
		letter-spacing: -0.03em;
	}
	.copy {
		max-width: 40rem;
	}
	.copy p {
		font-size: clamp(1.05rem, 1.4vw, 1.3rem);
		line-height: 1.4;
	}
	.copy .lead {
		font-size: clamp(1.4rem, 2.4vw, 2.2rem);
		font-weight: 800;
		font-stretch: 85%;
		line-height: 1.05;
	}
	.copy .campaign {
		background: var(--blue);
		color: var(--white);
		padding: 1rem 1.1rem;
		font-weight: 600;
	}
	.charter {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		border-top: 3px solid var(--black);
	}
	.charter li {
		display: grid;
		align-content: start;
		gap: 0.6rem;
		padding: 1rem 1rem 1.4rem 0;
		border-right: 1px solid var(--black);
		padding-left: 1rem;
	}
	.charter li:first-child {
		padding-left: 0;
	}
	.charter li:last-child {
		border-right: 0;
	}
	.charter .n {
		font-size: 0.8rem;
		font-weight: 700;
	}
	.charter .t {
		font-size: clamp(1.3rem, 2vw, 2rem);
		font-weight: 900;
		font-stretch: 75%;
		line-height: 0.95;
		text-transform: uppercase;
	}
	.charter .d {
		font-size: 0.92rem;
		line-height: 1.4;
		color: var(--charcoal-soft);
	}
	.charter .tag {
		justify-self: start;
		background: var(--acid);
		font-size: 0.66rem;
		font-weight: 800;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		padding: 0.2rem 0.45rem;
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.6rem 1rem;
	}
	.actions .fine {
		margin: 0;
	}
	.go.ghost {
		background: transparent;
		color: var(--black);
		outline: 3px solid var(--black);
		outline-offset: -3px;
	}

	.more {
		background: var(--black);
		color: var(--white);
		padding: clamp(3rem, 6vw, 5rem) var(--gutter) 6rem;
	}
	.more ul {
		list-style: none;
		margin: 0;
		padding: 0;
		border-top: 3px solid var(--white);
	}
	.more a {
		display: grid;
		grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr) auto;
		gap: 1rem;
		align-items: baseline;
		padding: 0.9rem 0;
		border-bottom: 1px solid rgb(244 243 237 / 0.35);
		text-decoration: none;
	}
	.more .t {
		font-size: clamp(1.6rem, 4vw, 3.6rem);
		font-weight: 900;
		font-stretch: 72%;
		line-height: 0.9;
		text-transform: uppercase;
	}
	.more .n {
		font-size: 0.9rem;
		color: rgb(244 243 237 / 0.7);
	}
	.more .arrow {
		font-size: 1.6rem;
		transition: transform 0.25s var(--out);
	}
	.more a:hover .t,
	.more a:focus-visible .t {
		color: var(--acid);
	}
	.more a:hover .arrow {
		transform: translateX(0.4rem);
	}
	.more .end {
		margin-top: 3rem;
		display: flex;
		flex-wrap: wrap;
		gap: 1rem 2rem;
		align-items: center;
	}
	.more .end .go {
		background: var(--white);
		color: var(--black);
	}
	.more .fine {
		color: rgb(244 243 237 / 0.6);
		margin: 0;
	}
	@media (max-width: 860px) {
		.question :global(.hl) {
			--size: 11vw;
		}
		.grid {
			grid-template-columns: 1fr;
		}
		.charter {
			grid-template-columns: 1fr 1fr;
		}
		.charter li:nth-child(3) {
			padding-left: 0;
		}
		.charter li:nth-child(2n) {
			border-right: 0;
		}
		.more a {
			grid-template-columns: 1fr auto;
		}
		.more .n {
			grid-column: 1;
		}
		.more .arrow {
			grid-column: 2;
			grid-row: 1 / span 2;
		}
	}
	@media (max-width: 520px) {
		.charter {
			grid-template-columns: 1fr;
		}
		.charter li {
			padding-left: 0;
			border-right: 0;
			border-bottom: 1px solid var(--black);
		}
	}
</style>
