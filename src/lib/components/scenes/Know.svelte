<!-- 02 · IT KNOWS YOU. Three exchanges; each leaves a memory object. Then, abruptly, the update. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import Bond from '../Bond.svelte';
	import Headline from '../Headline.svelte';
	import { exchanges, know, type MemoryId, type Option } from '#lib/story/script.ts';
	import { story } from '#lib/story/state.svelte.ts';
	import type { MemState } from '../Memory.svelte';

	let { onnext }: { onnext: () => void } = $props();

	const firstVisit = !story.answers.word;
	let arriving = $state<MemoryId[]>(firstVisit ? ['name'] : []);
	let line = $state('');
	let talking = $state(false);
	let beat = $state<number[] | null>(null);
	let busy = $state(false);
	let talkTimer: ReturnType<typeof setTimeout>;
	let timers: ReturnType<typeof setTimeout>[] = [];

	const step = $derived(exchanges.findIndex((e) => !story.answers[e.id]));
	const current = $derived(step >= 0 ? exchanges[step] : null);
	const done = $derived(step === -1);

	const states = $derived.by(() => {
		const s: Partial<Record<MemoryId, MemState>> = { name: 'kept' };
		for (const e of exchanges) if (story.answers[e.id]) s[e.id] = 'kept';
		return s;
	});

	function later(fn: () => void, ms: number) {
		timers.push(setTimeout(fn, ms));
	}
	function say(text: string) {
		line = text;
		talking = true;
		clearTimeout(talkTimer);
		talkTimer = setTimeout(() => (talking = false), text.length * 28 + 350);
	}

	onMount(() => {
		later(() => (current ? say(current.ask) : finish()), 700);
		return () => {
			timers.forEach(clearTimeout);
			clearTimeout(talkTimer);
		};
	});

	function answer(o: Option) {
		if (!current || busy) return;
		busy = true;
		const ex = current;
		story.answers[ex.id] = o.id;
		arriving = [...arriving, ex.id];
		say(o.reply);
		if (o.pattern) {
			beat = o.pattern;
			later(() => (beat = null), 3800);
		}
		later(() => {
			busy = false;
			if (current) say(current.ask);
			else finish();
		}, o.pattern ? 2600 : 2000);
	}

	/* Once all three exist, the visitor plays with them, and the update interrupts. */
	let armedAt = 0;
	let interrupted = false;
	function finish() {
		say(know.done);
		armedAt = performance.now() + 2600;
		later(interrupt, 12000);
	}
	function interrupt() {
		if (interrupted) return;
		interrupted = true;
		onnext();
	}
	function touched() {
		if (done && armedAt && performance.now() > armedAt) later(interrupt, 450);
	}
	function opened(id: MemoryId) {
		if (!done) return;
		if (id === 'word') say(know.inspect.word(states.word ? (exchanges[0].options.find((x) => x.id === story.answers.word)?.label ?? '') : ''));
		else if (id === 'name') say(know.inspect.name);
		else if (id === 'rhythm') say(know.inspect.rhythm);
		else say(know.inspect.gift);
		touched();
	}
</script>

<section class="scene" aria-labelledby="know-h">
	<Headline id="know-h" lines={know.headline} class="hl" />

	<div class="field">
		<Bond design={story.design} {states} {line} sayBg="#233CFF" who={story.design.name} {talking} {beat} {arriving} onopen={opened} onmoved={touched} />
	</div>

	<div class="talk">
		{#if current}
			<p class="q" aria-hidden="true">{current.ask}</p>
			<div class="opts" role="group" aria-label={current.ask}>
				{#each current.options as o, i (o.id)}
					<button class="opt" disabled={busy} onclick={() => answer(o)} aria-label={o.label}>
						<span class="n">{i + 1}</span>
						{#if o.pattern}
							<span class="bars" aria-hidden="true">{#each o.pattern as b, j (j)}<i class:on={b}></i>{/each}</span>
						{:else if o.shape}
							<svg class="shape" viewBox="0 0 100 100" aria-hidden="true">
								{#if o.shape === 'circle'}<circle cx="50" cy="50" r="46" />{:else if o.shape === 'square'}<rect x="6" y="6" width="88" height="88" />{:else}<polygon points="50,6 95,92 5,92" />{/if}
							</svg>
						{/if}
						<span class="w">{o.label}</span>
					</button>
				{/each}
			</div>
		{:else}
			<p class="arrange">{know.arrange}</p>
		{/if}
	</div>
</section>

<style>
	.scene {
		--bar: 12.5rem;
		position: relative;
		height: 100svh;
		min-height: 560px;
		background: var(--white);
		color: var(--black);
		display: grid;
		grid-template-rows: 1fr auto;
		overflow: hidden;
	}
	.scene :global(.hl) {
		position: absolute;
		left: var(--gutter);
		top: calc(3.2rem + 1vh);
		--size: min(22vw, 31svh);
		color: var(--black);
	}
	.field {
		position: relative;
		min-height: 0;
	}
	.talk {
		border-top: 2px solid var(--black);
		padding: 0.9rem var(--gutter) var(--gutter);
		display: grid;
		grid-template-columns: minmax(0, 0.8fr) minmax(0, 2fr);
		gap: var(--gutter);
		align-items: end;
		height: var(--bar);
		position: relative;
		z-index: 4;
		background: var(--white);
	}
	.q {
		margin: 0;
		font-size: clamp(1.4rem, 2.4vw, 2.2rem);
		font-weight: 900;
		font-stretch: 75%;
		line-height: 0.95;
	}
	.opts {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		border-left: 2px solid var(--black);
	}
	.opt {
		appearance: none;
		border: 0;
		border-right: 2px solid var(--black);
		border-radius: 0;
		background: none;
		padding: 0.5rem 0.8rem 0.4rem;
		display: grid;
		grid-template-columns: auto 1fr;
		grid-template-areas: 'n g' 'w w';
		gap: 0.4rem;
		align-items: start;
		text-align: left;
		transition:
			background 0.12s,
			color 0.12s;
	}
	.opt:hover:not(:disabled),
	.opt:focus-visible {
		background: var(--black);
		color: var(--white);
		outline: none;
	}
	.opt:disabled {
		opacity: 0.35;
		cursor: default;
	}
	.n {
		grid-area: n;
		font-size: 0.7rem;
		font-weight: 700;
	}
	.w {
		grid-area: w;
		font-size: clamp(1.8rem, 4.4vw, 4.2rem);
		font-weight: 900;
		font-stretch: 72%;
		line-height: 0.85;
	}
	.bars {
		grid-area: g;
		justify-self: end;
		display: flex;
		align-items: flex-end;
		gap: 3px;
		height: 1.4rem;
	}
	.bars i {
		width: 4px;
		height: 30%;
		background: currentColor;
	}
	.bars i.on {
		height: 100%;
	}
	.shape {
		grid-area: g;
		justify-self: end;
		width: 1.5rem;
		height: 1.5rem;
		fill: var(--blue);
	}
	.opt:hover .shape,
	.opt:focus-visible .shape {
		fill: var(--acid);
	}
	.arrange {
		grid-column: 1 / -1;
		margin: 0;
		font-size: clamp(1.4rem, 3vw, 2.6rem);
		font-weight: 900;
		font-stretch: 75%;
		line-height: 1;
		text-transform: uppercase;
	}
	@media (max-width: 760px) {
		.scene :global(.hl) {
			--size: 19vw;
		}
		.talk {
			height: auto;
			grid-template-columns: 1fr;
			gap: 0.6rem;
		}
	}
</style>
