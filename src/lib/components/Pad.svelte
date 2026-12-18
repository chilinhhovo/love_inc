<!-- A two-axis control: drag the square anywhere in the field. Arrow keys work too. -->
<script lang="ts">
	import { Spring } from 'svelte/motion';
	import { clamp } from '#lib/utils/motion.svelte.ts';

	interface Props {
		x: number;
		y: number;
		labels: { left: string; right: string; top: string; bottom: string };
		/** Locked: the marker can be dragged, but drifts back on release. */
		locked?: boolean;
		color?: string;
		onchange?: (x: number, y: number, done: boolean) => void;
		onlocked?: () => void;
	}
	let { x, y, labels, locked = false, color = 'var(--acid)', onchange, onlocked }: Props = $props();

	const off = new Spring({ x: 0, y: 0 }, { stiffness: 0.08, damping: 0.35 });
	let field: HTMLDivElement;
	let active = $state(false);

	function at(e: PointerEvent) {
		const r = field.getBoundingClientRect();
		return { x: clamp((e.clientX - r.left) / r.width, 0, 1), y: clamp(1 - (e.clientY - r.top) / r.height, 0, 1) };
	}
	function set(p: { x: number; y: number }, done: boolean) {
		if (locked) {
			off.set({ x: p.x - x, y: p.y - y }, { instant: true });
			if (done) {
				off.target = { x: 0, y: 0 };
				onlocked?.();
			}
		} else onchange?.(p.x, p.y, done);
	}
	function down(e: PointerEvent) {
		field.setPointerCapture(e.pointerId);
		active = true;
		set(at(e), false);
	}
	function move(e: PointerEvent) {
		if (active) set(at(e), false);
	}
	function up(e: PointerEvent) {
		if (!active) return;
		active = false;
		set(at(e), true);
	}
	function key(e: KeyboardEvent) {
		const d = e.shiftKey ? 0.2 : 0.08;
		const m: Record<string, [number, number]> = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, d], ArrowDown: [0, -d] };
		const v = m[e.key];
		if (!v) return;
		e.preventDefault();
		set({ x: clamp(x + v[0] * (locked ? 4 : 1), 0, 1), y: clamp(y + v[1] * (locked ? 4 : 1), 0, 1) }, true);
	}

	const px = $derived(clamp(x + off.current.x, 0, 1));
	const py = $derived(clamp(y + off.current.y, 0, 1));
</script>

<div class="pad">
	<span class="l t">{labels.top}</span>
	<div
		class="field"
		bind:this={field}
		role="slider"
		tabindex="0"
		aria-label="{labels.left} to {labels.right}, {labels.bottom} to {labels.top}. Use arrow keys."
		aria-valuenow={Math.round(x * 100)}
		aria-valuetext="{x < 0.5 ? labels.left : labels.right}, {y < 0.5 ? labels.bottom : labels.top}"
		onpointerdown={down}
		onpointermove={move}
		onpointerup={up}
		onpointercancel={up}
		onkeydown={key}
	>
		<span class="cross h"></span>
		<span class="cross v"></span>
		<span class="mark" style:left="{px * 100}%" style:top="{(1 - py) * 100}%" style:--m={color}></span>
	</div>
	<span class="l b">{labels.bottom}</span>
	<span class="l lft">{labels.left}</span>
	<span class="l r">{labels.right}</span>
</div>

<style>
	.pad {
		display: grid;
		grid-template-columns: auto auto auto;
		grid-template-areas: '. t .' 'lft f r' '. b .';
		align-items: center;
		justify-items: center;
		gap: 0.25rem 0.35rem;
	}
	.l {
		font-size: 0.6rem;
		font-weight: 700;
		letter-spacing: 0.08em;
	}
	.t {
		grid-area: t;
	}
	.b {
		grid-area: b;
	}
	.lft {
		grid-area: lft;
		writing-mode: vertical-rl;
		transform: rotate(180deg);
	}
	.r {
		grid-area: r;
		writing-mode: vertical-rl;
	}
	.field {
		grid-area: f;
		position: relative;
		width: var(--pad, clamp(84px, 9vw, 128px));
		aspect-ratio: 1;
		border: 2px solid currentColor;
		touch-action: none;
		cursor: crosshair;
	}
	.cross {
		position: absolute;
		background: currentColor;
		opacity: 0.35;
	}
	.cross.h {
		left: 0;
		right: 0;
		top: 50%;
		height: 1px;
	}
	.cross.v {
		top: 0;
		bottom: 0;
		left: 50%;
		width: 1px;
	}
	.mark {
		position: absolute;
		width: 18px;
		height: 18px;
		background: var(--m);
		outline: 2px solid #141414;
		transform: translate(-50%, -50%);
		pointer-events: none;
	}
	.field:focus-visible {
		outline: 3px solid currentColor;
		outline-offset: 4px;
	}
</style>
