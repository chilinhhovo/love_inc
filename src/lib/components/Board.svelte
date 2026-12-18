<!--
  YOU | THE COMPANY. The relationship split into objects.
  Company-held objects can be dragged, but they hit the line and snap back.
  Objects handed back by a rule cross over and become yours to move.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import Creature from './Creature.svelte';
	import { companyDesign, objects, own, type ObjectId } from '#lib/story/script.ts';
	import { story } from '#lib/story/state.svelte.ts';
	import { clamp } from '#lib/utils/motion.svelte.ts';

	interface Props {
		/** Rendered between the colour fields and the objects. */
		backdrop?: Snippet;
		/** Objects returned to the visitor by protections. */
		unlocked?: ObjectId[];
		compact?: boolean;
		ontry?: (id: ObjectId) => void;
	}
	let { backdrop, unlocked = [], compact = false, ontry }: Props = $props();

	/*
	 * Positions use two axes: s runs from your side (0) to the company's (100),
	 * o runs across. Landscape: s is horizontal. Portrait: s is vertical.
	 */
	type P = { s: number; o: number };

	let board: HTMLDivElement;
	let vertical = $state(false);
	$effect(() => {
		const ro = new ResizeObserver(([e]) => (vertical = e.contentRect.height > e.contentRect.width * 1.05));
		ro.observe(board);
		return () => ro.disconnect();
	});

	/** Free objects the visitor has dropped somewhere. */
	let placed = $state<Partial<Record<ObjectId, P>>>({});
	let rule = $state<{ id: number; text: string; tone: 'no' | 'yes' } | null>(null);
	let hit = $state<ObjectId | null>(null);
	let ruleTimer: ReturnType<typeof setTimeout>;
	let n = 0;

	const isFree = (id: ObjectId) => objects.find((o) => o.id === id)!.side === 'you' || unlocked.includes(id);
	const sideOf = (id: ObjectId): 'you' | 'company' => {
		const p = placed[id];
		if (p) return p.s < 50 ? 'you' : 'company';
		return isFree(id) ? 'you' : 'company';
	};

	const grid = (ss: number[], os: number[]) => os.flatMap((o) => ss.map((s) => ({ s, o })));
	const slots = $derived(
		vertical
			? { you: grid([17, 29, 41], [18, 50, 82]), co: grid([60, 72, 84], [18, 50, 82]) }
			: compact
				? { you: grid([14, 36], [27, 46, 65, 84]), co: grid([64, 86], [27, 46, 65, 84]) }
				: { you: grid([14, 36], [30, 50, 70]), co: grid([64, 86], [30, 50, 70]) }
	);
	/** Half an object's extent along the side axis, in %. */
	const half = $derived(vertical ? 5 : compact ? 9 : 8);

	const home = $derived.by(() => {
		const out = {} as Record<ObjectId, P>;
		let yi = 0;
		let ci = 0;
		// Your own things first, then what is returned to you.
		const order = [...objects].sort((a, b) => (a.side === 'you' ? -1 : 0) - (b.side === 'you' ? -1 : 0));
		for (const o of order) {
			if (placed[o.id]) out[o.id] = placed[o.id]!;
			else if (isFree(o.id)) out[o.id] = slots.you[yi++ % slots.you.length];
			else out[o.id] = slots.co[ci++ % slots.co.length];
		}
		return out;
	});
	const screen = (p: P) => (vertical ? { left: p.o, top: p.s } : { left: p.s, top: p.o });

	function announce(text: string, tone: 'no' | 'yes') {
		rule = { id: ++n, text, tone };
		clearTimeout(ruleTimer);
		ruleTimer = setTimeout(() => (rule = null), 3600);
	}

	/* ── Dragging ── */
	let drag: { id: ObjectId; sx: number; sy: number; os: number; oo: number; s: number; o: number; moved: boolean } | null = $state(null);
	let snapping = $state<ObjectId | null>(null);

	function down(id: ObjectId, e: PointerEvent) {
		(e.currentTarget as Element).setPointerCapture(e.pointerId);
		const h = home[id];
		drag = { id, sx: e.clientX, sy: e.clientY, os: h.s, oo: h.o, s: h.s, o: h.o, moved: false };
	}
	function move(e: PointerEvent) {
		if (!drag) return;
		const r = board.getBoundingClientRect();
		const dx = ((e.clientX - drag.sx) / r.width) * 100;
		const dy = ((e.clientY - drag.sy) / r.height) * 100;
		const ds = vertical ? dy : dx;
		const dO = vertical ? dx : dy;
		if (Math.hypot(dx, dy) > 0.6) drag.moved = true;
		if (isFree(drag.id)) {
			drag.s = clamp(drag.os + ds, half, 100 - half);
			drag.o = clamp(drag.oo + dO, 10, 92);
			return;
		}
		// Resistance grows towards the line; the line does not give.
		const wall = 50 + half;
		const want = drag.os + ds;
		const eased = ds >= 0 ? drag.os + Math.min(ds, 3) : drag.os - (1 - Math.exp(ds / 20)) * 24;
		drag.s = Math.max(wall, eased);
		drag.o = clamp(drag.oo + dO * 0.5, 10, 92);
		if (want < wall) hit = drag.id;
		else if (hit === drag.id) hit = null;
	}
	function up() {
		if (!drag) return;
		const d = drag;
		drag = null;
		hit = null;
		if (isFree(d.id)) {
			if (!d.moved) return;
			const before = sideOf(d.id);
			placed[d.id] = { s: d.s, o: d.o };
			const after = sideOf(d.id);
			if (before !== after) announce(after === 'company' ? own.accepted : `${label(d.id)}: YOURS.`, after === 'company' ? 'no' : 'yes');
			return;
		}
		snapBack(d.id);
	}
	function snapBack(id: ObjectId) {
		snapping = id;
		setTimeout(() => (snapping = null), 650);
		announce(objects.find((o) => o.id === id)!.rule ?? '', 'no');
		if (!story.tried.includes(id)) story.tried.push(id);
		ontry?.(id);
	}
	function key(id: ObjectId, e: KeyboardEvent) {
		const toYou = vertical ? 'ArrowUp' : 'ArrowLeft';
		const toCo = vertical ? 'ArrowDown' : 'ArrowRight';
		if (![toYou, toCo, 'Enter', ' '].includes(e.key)) return;
		e.preventDefault();
		if (isFree(id)) {
			const toCompany = e.key === toCo || ((e.key === 'Enter' || e.key === ' ') && sideOf(id) === 'you');
			const h = home[id];
			placed[id] = { s: toCompany ? Math.max(h.s, 50 + half + 4) : Math.min(h.s, 50 - half - 4), o: h.o };
			announce(toCompany ? own.accepted : `${label(id)}: YOURS.`, toCompany ? 'no' : 'yes');
		} else {
			hit = id;
			setTimeout(() => (hit = null), 220);
			snapBack(id);
		}
	}

	const memCount = $derived(unlocked.includes('memories') ? 4 : 2);
	const showMine = $derived(unlocked.includes('character') || unlocked.includes('personality'));
	const name = $derived(story.design.name || 'IT');

	function label(id: ObjectId) {
		if (id === 'character') return showMine ? name : 'COMPANION 4.0';
		return objects.find((o) => o.id === id)!.label;
	}
	function note(id: ObjectId): string {
		const back = unlocked.includes(id);
		switch (id) {
			case 'character':
				return back ? 'COMES WITH YOU' : 'LICENSED, NOT SOLD';
			case 'personality':
				return back ? 'CHANGES ONLY WITH NOTICE' : 'VERSION 4.0';
			case 'memories':
				return `${memCount} OF 4 ACCESSIBLE`;
			case 'availability':
				return back ? 'YOURS TO KEEP' : 'UNTIL FURTHER NOTICE';
			case 'affection':
				return back ? 'NOT FOR SALE' : 'MONETISED';
			case 'time':
				return 'EVERY EVENING';
			case 'money':
				return '9.99 / MONTH';
		}
	}
</script>

<div class="board" class:compact class:vertical bind:this={board}>
	<div class="half you"><span class="side">{own.you}</span></div>
	<div class="half co"><span class="side">{own.company}</span></div>
	<div class="line" class:struck={!!hit} aria-hidden="true"></div>
	{@render backdrop?.()}

	<ul class="objs" aria-label="The relationship, as objects">
		{#each objects as o (o.id)}
			{@const h = screen(drag?.id === o.id ? { s: drag.s, o: drag.o } : home[o.id])}
			{@const free = isFree(o.id)}
			{@const returned = unlocked.includes(o.id)}
			<li
				class="obj {o.id}"
				class:locked={!free}
				class:returned
				class:mine={free && !returned}
				class:dragging={drag?.id === o.id}
				class:snap={snapping === o.id}
				class:hit={hit === o.id}
				style:left="{h.left}%"
				style:top="{h.top}%"
			>
				<button
					onpointerdown={(e) => down(o.id, e)}
					onpointermove={move}
					onpointerup={up}
					onpointercancel={up}
					onkeydown={(e) => key(o.id, e)}
					aria-label="{label(o.id)}. {note(o.id)}. {sideOf(o.id) === 'you' ? 'On your side' : 'On the company’s side'}.{free ? ' Arrow keys or Enter move it between sides.' : ' Locked. Press Enter to try to take it.'}"
				>
					<span class="lbl">{label(o.id)}</span>
					<span class="glyph" aria-hidden="true">
						{#if o.id === 'character'}
							<span class="mini"><Creature design={showMine ? story.design : companyDesign} face={showMine ? 'yours' : 'company'} /></span>
						{:else if o.id === 'personality'}
							<span class="pad"><i style:left="{(showMine && returned ? story.design.energy : 0.35) * 100}%" style:top="{(1 - (showMine && returned ? story.design.bold : 0.5)) * 100}%"></i></span>
						{:else if o.id === 'memories'}
							<span class="mems">{#each [0, 1, 2, 3] as i (i)}<i class:gone={i >= memCount}></i>{/each}</span>
						{:else if o.id === 'availability'}
							<span class="clock"><i></i></span>
						{:else if o.id === 'affection'}
							<span class="heart">{returned ? '■' : '€'}</span>
						{/if}
					</span>
					<span class="note">{note(o.id)}</span>
					{#if !free}<span class="lock">LOCKED</span>{/if}
				</button>
			</li>
		{/each}
	</ul>

	<div class="rule" aria-live="polite">
		{#if rule}
			{#key rule.id}<p class:yes={rule.tone === 'yes'}>{rule.text}</p>{/key}
		{/if}
	</div>
</div>

<style>
	.board {
		position: relative;
		width: 100%;
		height: 100%;
		container-type: size;
		overflow: hidden;
		user-select: none;
	}
	.half {
		position: absolute;
		top: 0;
		bottom: 0;
		width: 50%;
	}
	.you {
		left: 0;
		background: var(--white);
		color: var(--black);
	}
	.co {
		right: 0;
		background: var(--black);
		color: var(--white);
	}
	.side {
		position: absolute;
		top: var(--label-top, 2.5cqh);
		left: 2cqw;
		font-size: clamp(1.4rem, 6.5cqw, 7rem);
		font-weight: 900;
		font-stretch: 72%;
		line-height: 0.85;
		letter-spacing: -0.02em;
	}
	.line {
		position: absolute;
		left: 50%;
		top: 0;
		bottom: 0;
		width: 0;
		z-index: 2;
	}
	.vertical .half {
		width: auto;
		left: 0;
		right: 0;
		height: 50%;
	}
	.vertical .you {
		top: 0;
		bottom: auto;
	}
	.vertical .co {
		top: auto;
		bottom: 0;
	}
	.vertical .side {
		font-size: clamp(1.4rem, 11cqw, 4rem);
	}
	.vertical .co .side {
		top: auto;
		bottom: 0.7rem;
	}
	.vertical .line {
		left: 0;
		right: 0;
		top: 50%;
		bottom: auto;
		height: 0;
		width: auto;
	}
	.vertical .line.struck {
		height: 6px;
		width: auto;
		margin: -3px 0 0;
	}
	.line.struck {
		width: 6px;
		margin-left: -3px;
		background: var(--red);
	}
	.objs {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.obj {
		--ow: 16cqw;
		position: absolute;
		width: var(--ow);
		height: calc(var(--ow) * 0.6);
		max-height: 18cqh;
		transform: translate(-50%, -50%);
		z-index: 3;
		transition:
			left 0.8s var(--snap),
			top 0.8s var(--snap);
	}
	.compact .obj {
		--ow: 18cqw;
		max-height: 17cqh;
	}
	.obj.dragging {
		transition: none;
		z-index: 6;
	}
	.obj.snap {
		transition:
			left 0.55s cubic-bezier(0.3, 1.7, 0.5, 1),
			top 0.55s cubic-bezier(0.3, 1.7, 0.5, 1);
	}
	.obj.hit button {
		animation: knock 0.18s steps(2) infinite;
	}
	button {
		appearance: none;
		position: relative;
		width: 100%;
		height: 100%;
		border: 0;
		border-radius: 0;
		padding: 0.5em 0.6em;
		display: grid;
		grid-template-columns: 1fr auto;
		grid-template-rows: auto 1fr auto;
		grid-template-areas: 'lbl glyph' '. glyph' 'note note';
		text-align: left;
		cursor: grab;
		touch-action: none;
		font-size: clamp(0.6rem, 1.15cqw, 1rem);
	}
	.dragging button {
		cursor: grabbing;
		box-shadow: 0.6cqw 0.6cqw 0 currentColor;
	}
	.locked button {
		background: var(--red);
		color: var(--black);
	}
	.mine button {
		background: var(--blue);
		color: var(--white);
	}
	.returned button {
		background: var(--acid);
		color: var(--black);
		outline: 2px solid var(--black);
		outline-offset: -2px;
	}
	button:focus-visible {
		outline: 3px solid var(--acid);
		outline-offset: 3px;
	}
	.lbl {
		grid-area: lbl;
		font-size: 1.55em;
		font-weight: 900;
		font-stretch: 72%;
		line-height: 0.88;
		overflow-wrap: normal;
		hyphens: manual;
	}
	.note {
		grid-area: note;
		font-size: 0.78em;
		font-weight: 700;
		letter-spacing: 0.05em;
	}
	.lock {
		position: absolute;
		right: 0;
		bottom: 100%;
		background: var(--black);
		color: var(--red);
		font-size: 0.65em;
		font-weight: 800;
		letter-spacing: 0.08em;
		padding: 0.15em 0.4em;
	}
	.co ~ .objs .locked .lock {
		outline: 1px solid var(--red);
	}
	.glyph {
		grid-area: glyph;
		align-self: center;
		width: 4.2em;
		display: grid;
		place-items: center;
	}
	.mini {
		width: 4.4em;
		pointer-events: none;
	}
	.pad {
		position: relative;
		width: 3em;
		height: 3em;
		border: 2px solid currentColor;
	}
	.pad i {
		position: absolute;
		width: 0.7em;
		height: 0.7em;
		background: currentColor;
		transform: translate(-50%, -50%);
		transition:
			left 0.6s var(--snap),
			top 0.6s var(--snap);
	}
	.mems {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.3em;
	}
	.mems i {
		width: 1.2em;
		height: 1.2em;
		background: currentColor;
		transition: opacity 0.3s;
	}
	.mems i.gone {
		background: none;
		border: 2px solid currentColor;
		opacity: 0.45;
	}
	.clock {
		position: relative;
		width: 3em;
		height: 3em;
		border: 2px solid currentColor;
		border-radius: 50%;
	}
	.clock i {
		position: absolute;
		left: 50%;
		top: 12%;
		width: 2px;
		height: 38%;
		background: currentColor;
		transform-origin: bottom;
		animation: spin 6s linear infinite;
	}
	.returned .clock i {
		animation: none;
	}
	.heart {
		font-size: 2.6em;
		font-weight: 900;
		line-height: 1;
	}
	.rule {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 8;
		pointer-events: none;
		display: grid;
		justify-items: center;
	}
	.rule p {
		margin: 0;
		background: var(--acid);
		color: var(--black);
		padding: 0.5em 0.8em;
		font-size: clamp(0.85rem, 2.1cqw, 1.7rem);
		font-weight: 900;
		font-stretch: 80%;
		line-height: 1;
		text-transform: uppercase;
		max-width: 92%;
		animation: drop 0.25s var(--snap);
	}
	.rule p.yes {
		background: var(--blue);
		color: var(--white);
	}
	@keyframes knock {
		50% {
			transform: translateX(3px);
		}
	}
	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}
	@keyframes drop {
		from {
			transform: translateY(100%);
		}
	}
	.vertical .obj,
	.vertical.compact .obj {
		--ow: 29cqw;
		max-height: 10cqh;
	}
	.vertical button {
		font-size: clamp(0.5rem, 2.3cqw, 0.85rem);
		padding: 0.4em 0.5em;
	}
	.vertical .glyph {
		width: 3em;
	}
	.vertical .rule p {
		font-size: clamp(0.75rem, 3.6cqw, 1.1rem);
	}
</style>
