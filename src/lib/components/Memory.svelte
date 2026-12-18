<!--
  A shared memory as an object. Drag it, open it.
  After the update it may be altered (reduced to data) or deleted (an empty outline).
-->
<script lang="ts" module>
	export type MemState = 'kept' | 'altered' | 'deleting' | 'deleted';
</script>

<script lang="ts">
	import { onMount } from 'svelte';
	import { clamp } from '#lib/utils/motion.svelte.ts';

	interface Props {
		kind: 'name' | 'word' | 'rhythm' | 'gift';
		status: MemState;
		pos: { x: number; y: number };
		caption: string;
		text?: string;
		pattern?: number[];
		shape?: 'circle' | 'square' | 'triangle';
		open?: boolean;
		movable?: boolean;
		/** Fly out from the centre when it first appears. */
		arrive?: boolean;
		onopen?: () => void;
		onmoved?: (pos: { x: number; y: number }) => void;
	}
	let { kind, status, pos, caption, text = '', pattern = [], shape = 'circle', open = false, movable = true, arrive = false, onopen, onmoved }: Props = $props();

	let el: HTMLButtonElement;
	// Only the first mount decides whether it flies in.
	// svelte-ignore state_referenced_locally
	let landed = $state(!arrive);
	let drag: { sx: number; sy: number; moved: boolean } | null = null;
	let live: { x: number; y: number } | null = $state(null);

	onMount(() => {
		if (!landed) requestAnimationFrame(() => requestAnimationFrame(() => (landed = true)));
	});

	const at = $derived(live ?? (landed ? pos : { x: 50, y: 50 }));

	function field() {
		return (el.offsetParent as HTMLElement).getBoundingClientRect();
	}
	function down(e: PointerEvent) {
		if (status === 'deleting') return;
		el.setPointerCapture(e.pointerId);
		drag = { sx: e.clientX, sy: e.clientY, moved: false };
	}
	function move(e: PointerEvent) {
		if (!drag || !movable) return;
		if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 6) return;
		drag.moved = true;
		const r = field();
		live = { x: clamp(((e.clientX - r.left) / r.width) * 100, 6, 94), y: clamp(((e.clientY - r.top) / r.height) * 100, 8, 92) };
	}
	function up() {
		if (!drag) return;
		if (drag.moved && live) onmoved?.(live);
		else onopen?.();
		drag = null;
		live = null;
	}
	function key(e: KeyboardEvent) {
		const step = e.shiftKey ? 8 : 3;
		const m: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
		const v = m[e.key];
		if (!v || !movable) return;
		e.preventDefault();
		onmoved?.({ x: clamp(pos.x + v[0], 6, 94), y: clamp(pos.y + v[1], 8, 92) });
	}

	const label = $derived(
		status === 'deleted' || status === 'deleting'
			? `${caption}: deleted.`
			: `${caption}${text ? `: ${text}` : ''}${status === 'altered' ? ' (altered)' : ''}. ${movable ? 'Drag or use arrow keys to move. ' : ''}Press to open.`
	);
</script>

<button
	bind:this={el}
	class="mem {kind} {status}"
	class:open
	class:moving={!!live}
	class:landed
	style:left="clamp(calc(var(--u) * 0.9), {at.x}%, calc(100% - var(--u) * 0.9))"
	style:top="{at.y}%"
	aria-label={label}
	aria-expanded={open}
	onpointerdown={down}
	onpointermove={move}
	onpointerup={up}
	onpointercancel={up}
	onkeydown={key}
>
	{#if status === 'deleted'}
		<span class="void" aria-hidden="true"></span>
	{:else if kind === 'name'}
		<span class="slab">{text}</span>
	{:else if kind === 'word'}
		<span class="slab">{status === 'altered' ? '—' : text}</span>
	{:else if kind === 'rhythm'}
		<span class="slab">
			{#if status === 'altered'}
				<span class="data">PREFERENCE<br />RECORDED:<br />RHYTHM</span>
			{:else}
				{#each pattern as b, i (i)}<span class="bar" class:on={b} style:animation-delay="{i * 0.19}s"></span>{/each}
			{/if}
		</span>
	{:else}
		<svg class="gift" viewBox="0 0 100 100" aria-hidden="true">
			{#if shape === 'circle'}<circle cx="50" cy="50" r="48" />
			{:else if shape === 'square'}<rect x="4" y="4" width="92" height="92" />
			{:else}<polygon points="50,4 97,94 3,94" />{/if}
		</svg>
	{/if}
	<span class="cap" aria-hidden="true">{status === 'deleted' ? 'NOT FOUND' : caption}</span>
</button>

<style>
	.mem {
		--u: clamp(92px, 11vw, 168px);
		position: absolute;
		transform: translate(-50%, -50%);
		display: grid;
		justify-items: start;
		gap: 0.35rem;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		cursor: grab;
		touch-action: none;
		user-select: none;
		z-index: 3;
		transition:
			left 0.9s var(--out),
			top 0.9s var(--out),
			transform 0.25s var(--out);
	}
	.mem:not(.landed) {
		transform: translate(-50%, -50%) scale(0.2);
	}
	.mem.moving {
		transition: none;
		cursor: grabbing;
		z-index: 6;
		transform: translate(-50%, -50%) rotate(-3deg) scale(1.06);
	}
	.mem:hover:not(.moving) {
		transform: translate(-50%, -50%) translateY(-3px);
	}
	.mem:focus-visible {
		outline: none;
	}
	.mem:focus-visible .slab,
	.mem:focus-visible .gift,
	.mem:focus-visible .void {
		outline: 3px solid currentColor;
		outline-offset: 5px;
	}
	.slab {
		display: grid;
		place-items: center;
		min-width: var(--u);
		height: calc(var(--u) * 0.56);
		padding: 0 0.6em;
		font-weight: 900;
		font-stretch: 70%;
		line-height: 0.85;
		text-transform: uppercase;
		white-space: nowrap;
	}
	.name .slab {
		background: var(--blue);
		color: var(--white);
		font-size: calc(var(--u) * 0.3);
	}
	.word .slab {
		background: var(--acid);
		color: var(--blue);
		font-size: calc(var(--u) * 0.36);
		outline: 2px solid var(--black);
		outline-offset: -2px;
	}
	.rhythm .slab {
		background: var(--red);
		display: flex;
		align-items: flex-end;
		justify-content: center;
		gap: 6%;
		padding: 0.6em;
	}
	.bar {
		width: 7%;
		height: 25%;
		background: var(--black);
	}
	.bar.on {
		height: 100%;
	}
	.open .bar.on {
		animation: beat 1.52s steps(1) infinite;
	}
	.gift {
		width: calc(var(--u) * 0.62);
		height: calc(var(--u) * 0.62);
		fill: var(--black);
		overflow: visible;
	}
	.cap {
		font-size: 0.62rem;
		font-weight: 700;
		letter-spacing: 0.07em;
		text-transform: uppercase;
		max-width: var(--u);
		text-align: left;
		line-height: 1.15;
		opacity: 0;
		transform: translateY(-4px);
		transition:
			opacity 0.2s,
			transform 0.2s var(--out);
	}
	.open .cap,
	.mem:focus-visible .cap,
	.deleted .cap {
		opacity: 1;
		transform: none;
	}
	.open .slab,
	.open .gift {
		outline: 3px solid currentColor;
		outline-offset: 5px;
	}

	/* After the update */
	.altered .slab {
		background: var(--grey);
		color: var(--black);
		outline: 0;
	}
	.data {
		font-size: calc(var(--u) * 0.11);
		font-weight: 700;
		font-stretch: 100%;
		line-height: 1.1;
		align-self: center;
		text-align: left;
		letter-spacing: 0.04em;
	}
	.deleting {
		animation: vanish 0.9s steps(6) forwards;
		pointer-events: none;
	}
	.void {
		display: block;
		width: var(--u);
		height: calc(var(--u) * 0.56);
		border: 2px solid currentColor;
		background:
			linear-gradient(to top right, transparent calc(50% - 1px), currentColor calc(50% - 1px), currentColor calc(50% + 1px), transparent calc(50% + 1px));
	}
	.deleted {
		cursor: pointer;
	}

	@keyframes beat {
		0% {
			transform: scaleY(1);
		}
		6% {
			transform: scaleY(0.35);
		}
	}
	@keyframes vanish {
		0% {
			opacity: 1;
			clip-path: inset(0 0 0 0);
		}
		30% {
			opacity: 1;
			clip-path: inset(30% 0 20% 0);
			translate: 8px 0;
		}
		60% {
			opacity: 0.6;
			clip-path: inset(60% 0 0 0);
			translate: -6px 0;
		}
		100% {
			opacity: 0;
			clip-path: inset(100% 0 0 0);
		}
	}
	@media (max-width: 760px) {
		.cap {
			display: none;
		}
		.open .cap,
		.deleted .cap {
			display: block;
		}
	}
</style>
