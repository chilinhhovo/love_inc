<!-- 01 · THIS IS YOURS. Make a companion: shape, colour, temperament, name. -->
<script lang="ts">
	import Creature from '../Creature.svelte';
	import Headline from '../Headline.svelte';
	import Say from '../Say.svelte';
	import Pad from '../Pad.svelte';
	import { colors, make, tempers, temperOf, NAME_MAX, type ColorId, type Design } from '#lib/story/script.ts';
	import { story } from '#lib/story/state.svelte.ts';

	let { onnext }: { onnext: () => void } = $props();

	const d = story.design;
	let line = $state(make.greeting);
	let talking = $state(false);
	let creatureEl: HTMLDivElement;
	let talkTimer: ReturnType<typeof setTimeout>;
	let nameTimer: ReturnType<typeof setTimeout>;

	function say(text: string) {
		line = text;
		talking = true;
		clearTimeout(talkTimer);
		talkTimer = setTimeout(() => (talking = false), text.length * 28 + 350);
	}

	/* Shape */
	let before: Design | null = null;
	function edit(patch: Partial<Design>, done: boolean) {
		if (!before) before = { ...d };
		Object.assign(d, patch);
		if (!done) return;
		const b = before;
		before = null;
		if (Math.abs(d.round - b.round) > 0.12) return say(d.round > b.round ? make.shape.round : make.shape.square);
		const area = d.w * d.h - b.w * b.h;
		if (Math.abs(area) > 0.25) return say(area > 0 ? make.shape.big : make.shape.small);
		if (d.h > d.w * 1.2) return say(make.shape.tall);
		if (d.w > d.h * 1.2) return say(make.shape.wide);
	}

	/* Colour: tap a chip, or drag it onto the companion. */
	let drag: { id: ColorId; x: number; y: number; sx: number; sy: number; over: boolean } | null = $state(null);

	function setColor(id: ColorId) {
		d.color = id;
		say(colors.find((c) => c.id === id)!.line);
	}
	function chipDown(id: ColorId, e: PointerEvent) {
		(e.currentTarget as Element).setPointerCapture(e.pointerId);
		drag = { id, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, over: false };
	}
	function overCreature(x: number, y: number) {
		const r = creatureEl.getBoundingClientRect();
		const pad = r.width * 0.15;
		return x > r.left + pad && x < r.right - pad && y > r.top + pad && y < r.bottom - pad;
	}
	function chipMove(e: PointerEvent) {
		if (!drag) return;
		drag.x = e.clientX;
		drag.y = e.clientY;
		drag.over = overCreature(e.clientX, e.clientY);
	}
	function chipUp(e: PointerEvent) {
		if (!drag) return;
		const moved = Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy);
		if (moved < 6 || overCreature(e.clientX, e.clientY)) setColor(drag.id);
		drag = null;
	}

	/* Temperament */
	const temper = $derived(temperOf(d));
	let temperBefore = temperOf(d);
	function setTemper(energy: number, bold: number, done: boolean) {
		d.energy = energy;
		d.bold = bold;
		if (done && temper !== temperBefore) {
			temperBefore = temper;
			say(tempers[temper].line);
		}
	}

	/* Name */
	function onName(e: Event) {
		const el = e.currentTarget as HTMLInputElement;
		d.name = el.value.toUpperCase().replace(/[^\p{L}\p{N} '\-.]/gu, '').slice(0, NAME_MAX);
		el.value = d.name;
		clearTimeout(nameTimer);
		const n = d.name.trim();
		if (n) nameTimer = setTimeout(() => say(make.named(n)), 650);
	}

	const named = $derived(d.name.trim().length > 0);
	const fillHex = $derived(colors.find((c) => c.id === d.color)!.hex);
</script>

<section class="scene" aria-labelledby="make-h">
	<div class="stage">
		<Headline id="make-h" tag="h1" lines={make.headline} class="hl" />

		<div class="creature" bind:this={creatureEl} class:target={drag?.over}>
			<div class="say"><Say text={line} who={d.name.trim() || ''} /></div>
			<Creature design={d} editable {talking} onedit={edit} label="Your companion, {d.name || 'not yet named'}. {tempers[temper].label}." />
			<p class="label hint-handles" aria-hidden="true">{make.labels.handles}</p>
		</div>
	</div>

	<div class="colors" role="group" aria-label="{make.labels.color}: tap, or drag onto the companion">
		<p class="label">{make.labels.color}</p>
		{#each colors as c (c.id)}
			<button
				class="chip"
				style:--c={c.hex}
				aria-label={c.label}
				aria-pressed={d.color === c.id}
				onpointerdown={(e) => chipDown(c.id, e)}
				onpointermove={chipMove}
				onpointerup={chipUp}
				onpointercancel={() => (drag = null)}
				onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setColor(c.id))}
			></button>
		{/each}
	</div>

	<div class="bottom">
		<label class="name">
			<span class="label">{make.labels.name}</span>
			<input
				type="text"
				value={d.name}
				oninput={onName}
				maxlength={NAME_MAX}
				placeholder="TYPE A NAME"
				autocomplete="off"
				autocapitalize="characters"
				spellcheck="false"
				style:--fill={fillHex}
			/>
		</label>

		<div class="temper">
			<span class="label">{make.labels.temper}</span>
			<Pad x={d.energy} y={d.bold} onchange={setTemper} labels={{ left: 'CALM', right: 'WILD', top: 'BOLD', bottom: 'SHY' }} />
			<span class="word" aria-hidden="true">{tempers[temper].label}</span>
		</div>

		<div class="keep">
			<button class="go" disabled={!named} onclick={onnext}>{make.keep(d.name.trim())}</button>
		</div>
	</div>

	{#if drag && Math.hypot(drag.x - drag.sx, drag.y - drag.sy) > 6}
		<div class="ghost" style:--c={colors.find((c) => c.id === drag!.id)!.hex} style:left="{drag.x}px" style:top="{drag.y}px" aria-hidden="true"></div>
	{/if}
</section>

<style>
	.scene {
		position: relative;
		height: 100svh;
		min-height: 560px;
		background: var(--blue);
		color: var(--white);
		display: grid;
		grid-template-columns: 1fr auto;
		grid-template-rows: 1fr auto;
		grid-template-areas: 'stage colors' 'bottom bottom';
		overflow: hidden;
	}
	.stage {
		grid-area: stage;
		position: relative;
		min-height: 0;
	}
	.stage :global(.hl) {
		position: absolute;
		left: var(--gutter);
		top: calc(3.2rem + 1vh);
		--size: min(26vw, 39svh);
		color: var(--white);
	}
	.creature {
		position: absolute;
		left: 58%;
		top: 54%;
		width: min(58svh, 40vw);
		transform: translate(-50%, -50%);
		z-index: 2;
	}
	.creature.target::after {
		content: '';
		position: absolute;
		inset: 12%;
		outline: 3px solid var(--acid);
		pointer-events: none;
	}
	.say {
		position: absolute;
		left: 78%;
		top: 2%;
		z-index: 3;
		width: max-content;
	}
	.hint-handles {
		position: absolute;
		left: 4%;
		bottom: 2%;
		opacity: 0.75;
		margin: 0;
	}

	.colors {
		grid-area: colors;
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: 0.6rem;
		padding: 4rem var(--gutter) 0 0;
		z-index: 2;
	}
	.colors .label {
		margin: 0 0 0.2rem;
	}
	.chip {
		width: clamp(44px, 5.2vw, 72px);
		aspect-ratio: 1;
		border: 0;
		padding: 0;
		background: var(--c);
		touch-action: none;
		position: relative;
		transition: transform 0.2s var(--out);
	}
	.chip:hover {
		transform: translateX(-4px);
	}
	.chip[aria-pressed='true']::after {
		content: '';
		position: absolute;
		inset: -6px;
		border: 3px solid var(--white);
	}
	.ghost {
		position: fixed;
		width: 64px;
		height: 64px;
		background: var(--c);
		transform: translate(-50%, -50%) rotate(-6deg);
		pointer-events: none;
		z-index: 90;
		box-shadow: 8px 8px 0 var(--black);
	}

	.bottom {
		grid-area: bottom;
		display: grid;
		grid-template-columns: minmax(0, 1.4fr) auto minmax(0, 1fr);
		align-items: end;
		gap: clamp(1rem, 3vw, 3rem);
		padding: 0 var(--gutter) var(--gutter);
		border-top: 2px solid var(--white);
		padding-top: 0.9rem;
		z-index: 2;
	}
	.name {
		display: grid;
		gap: 0.2rem;
		min-width: 0;
	}
	.name input {
		width: 100%;
		min-width: 0;
		background: transparent;
		border: 0;
		border-radius: 0;
		padding: 0;
		font-size: clamp(2.6rem, 7.5vw, 7rem);
		font-weight: 900;
		font-stretch: 70%;
		line-height: 0.9;
		letter-spacing: -0.02em;
		text-transform: uppercase;
		color: var(--fill);
		caret-color: var(--acid);
	}
	.name input::placeholder {
		color: rgb(244 243 237 / 0.35);
	}
	.name input:focus {
		outline: none;
	}
	.name:focus-within .label {
		color: var(--acid);
	}
	.temper {
		display: grid;
		grid-template-columns: auto auto;
		grid-template-rows: auto auto;
		gap: 0.3rem 0.9rem;
		align-items: end;
	}
	.temper .label {
		grid-column: 1 / -1;
	}
	.word {
		font-size: clamp(1.4rem, 2.6vw, 2.4rem);
		font-weight: 900;
		font-stretch: 75%;
		line-height: 0.9;
		color: var(--acid);
		writing-mode: vertical-rl;
		transform: rotate(180deg);
	}
	.keep {
		justify-self: end;
	}
	.keep .go {
		background: var(--acid);
		color: var(--black);
		font-size: clamp(1rem, 1.6vw, 1.4rem);
	}

	@media (max-width: 760px) {
		.scene {
			height: auto;
			min-height: 100svh;
			grid-template-columns: 1fr;
			grid-template-rows: minmax(52svh, 1fr) auto auto;
			grid-template-areas: 'stage' 'colors' 'bottom';
		}
		.stage :global(.hl) {
			--size: 25vw;
			top: 3rem;
		}
		.creature {
			left: 50%;
			top: 62%;
			width: min(80vw, 44svh);
		}
		.say {
			left: 2%;
			top: -2%;
		}
		.hint-handles {
			display: none;
		}
		.colors {
			flex-direction: row;
			align-items: center;
			padding: 0 var(--gutter) 0.8rem;
		}
		.colors .label {
			margin: 0 auto 0 0;
		}
		.bottom {
			grid-template-columns: 1fr auto;
			grid-template-areas: 'name name' 'temper keep';
		}
		.name {
			grid-area: name;
		}
		.temper {
			grid-area: temper;
		}
		.keep {
			grid-area: keep;
		}
	}
</style>
