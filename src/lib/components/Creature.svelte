<!--
  The companion: one rectangle, two eyes, a mouth.
  Its shape, colour and temperament come from the visitor. Its movement is procedural.
  With `editable`, it wears selection handles: the visitor's controls.
  With `locked`, the same handles stretch a little and then spring back.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { Spring } from 'svelte/motion';
	import { colorById, LIMITS, type Design } from '#lib/story/script.ts';
	import { motion, clamp } from '#lib/utils/motion.svelte.ts';

	interface Props {
		design: Design;
		face?: 'yours' | 'company';
		editable?: boolean;
		locked?: boolean;
		talking?: boolean;
		beat?: number[] | null;
		/** Override the fill for a moment (hex). */
		flash?: string | null;
		label?: string;
		handleColor?: string;
		onedit?: (patch: Partial<Design>, done: boolean) => void;
		onlocked?: () => void;
	}

	let {
		design,
		face = 'yours',
		editable = false,
		locked = false,
		talking = false,
		beat = null,
		flash = null,
		label = 'The companion',
		handleColor = '#F4F3ED',
		onedit,
		onlocked
	}: Props = $props();

	const B = 150;

	// Locked controls give a little, then return.
	const give = { w: new Spring(0, { stiffness: 0.12, damping: 0.32 }), h: new Spring(0, { stiffness: 0.12, damping: 0.32 }), r: new Spring(0, { stiffness: 0.12, damping: 0.32 }) };

	const W = $derived(B * clamp(design.w + give.w.current, 0.3, 1.7));
	const H = $derived(B * clamp(design.h + give.h.current, 0.3, 1.7));
	const R = $derived((Math.min(W, H) / 2) * clamp(design.round + give.r.current, 0, 1));

	const col = $derived(colorById(design.color));
	const fill = $derived(flash ?? col.hex);
	const ink = $derived(flash ? (flash === '#141414' ? '#F4F3ED' : '#141414') : col.ink);

	/* ── Procedural motion ── */
	let bob = $state(0);
	let rot = $state(0);
	let sq = $state(1);
	let lean = $state(0);
	let gx = $state(0);
	let gy = $state(0);
	let blink = $state(1);
	let mouth = $state(0);

	let svg: SVGSVGElement;
	let pointer: { x: number; y: number } | null = null;

	onMount(() => {
		let raf = 0;
		let last = performance.now();
		let nextBlink = last + 1800;
		let impulse = 0;
		let step = -1;
		const loop = (now: number) => {
			raf = requestAnimationFrame(loop);
			const dt = Math.min(0.05, (now - last) / 1000);
			last = now;
			if (motion.reduced) {
				bob = 0;
				rot = 0;
				sq = 1;
				lean = 0;
				gx = gy = 0;
				blink = 1;
				mouth = talking ? 0.6 : 0;
				return;
			}
			const t = now / 1000;
			const e = design.energy;
			const b = design.bold;

			// Pointer, in the creature's own units.
			let px = 0;
			let py = 0;
			let near = 0;
			if (pointer && svg) {
				const r = svg.getBoundingClientRect();
				const s = 340 / r.width;
				px = (pointer.x - (r.left + r.width / 2)) * s;
				py = (pointer.y - (r.top + r.height / 2)) * s;
				const d = Math.hypot(px, py);
				near = clamp(1 - d / 900, 0, 1);
				px /= d || 1;
				py /= d || 1;
			}

			if (face === 'company') {
				// Identical for everyone: a slow, even sway. Looks straight ahead.
				bob = Math.sin(t * 1.6) * 4;
				rot = 0;
				sq = 1;
				lean += (0 - lean) * 0.1;
				gx = gy = 0;
				blink = (t % 4) < 0.14 ? 0.15 : 1;
			} else {
				const f = 0.45 + 2.1 * e;
				const A = 3 + 15 * e;
				if (beat) {
					const s = Math.floor(t / 0.19) % beat.length;
					if (s !== step) {
						step = s;
						if (beat[s]) impulse = 1;
					}
				}
				impulse = Math.max(0, impulse - dt * 5);
				bob = Math.sin(t * Math.PI * 2 * f) * A - impulse * 26;
				rot = Math.sin(t * Math.PI * f + 1) * (1 + 7 * e) + (e > 0.78 ? Math.sin(t * 23) * 1.2 : 0);
				sq = 1 + Math.sin(t * Math.PI * 4 * f) * 0.025 * e + impulse * 0.08;
				// Bold leans in; shy leans away.
				const dir = (b - 0.5) * 2;
				lean += (px * dir * 26 * near - lean) * 0.08;
				const look = b < 0.3 ? -1 : 1;
				gx += (px * look * 7 * (pointer ? 1 : 0) - gx) * 0.2;
				gy += ((pointer ? py * look * 5 : 0) + (b < 0.3 ? 4 : 0) - gy) * 0.2;
				if (now > nextBlink) {
					blink = 0.12;
					if (now > nextBlink + 110) {
						blink = 1;
						nextBlink = now + 1400 + Math.random() * (4200 - 2600 * e);
					}
				}
			}
			mouth = talking ? 0.5 + 0.5 * Math.abs(Math.sin(t * 14)) : Math.max(0, mouth - dt * 4);
		};
		raf = requestAnimationFrame(loop);
		const move = (e: PointerEvent) => (pointer = { x: e.clientX, y: e.clientY });
		const leave = () => (pointer = null);
		window.addEventListener('pointermove', move, { passive: true });
		document.addEventListener('pointerleave', leave);
		return () => {
			cancelAnimationFrame(raf);
			window.removeEventListener('pointermove', move);
			document.removeEventListener('pointerleave', leave);
		};
	});

	/* ── Handles ── */
	type Grip = 'corner' | 'radius';
	let dragging: Grip | null = $state(null);
	let start: Design | null = null;

	function toLocal(e: PointerEvent) {
		const m = svg.getScreenCTM();
		if (!m) return { x: 0, y: 0 };
		const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
		return { x: p.x, y: p.y };
	}

	function patchFor(grip: Grip, x: number, y: number): Partial<Design> {
		if (grip === 'corner') {
			return { w: clamp((Math.abs(x) * 2) / B, LIMITS.min, LIMITS.max), h: clamp((Math.abs(y) * 2) / B, LIMITS.min, LIMITS.max) };
		}
		const w = B * design.w;
		const h = B * design.h;
		const r = ((x + w / 2) + (y + h / 2)) / 2;
		return { round: clamp(r / (Math.min(w, h) / 2), 0, 1) };
	}

	function down(grip: Grip, e: PointerEvent) {
		e.preventDefault();
		(e.currentTarget as Element).setPointerCapture(e.pointerId);
		dragging = grip;
		start = { ...design };
	}

	function apply(grip: Grip, patch: Partial<Design>, done: boolean) {
		if (!locked) {
			onedit?.(patch, done);
			return;
		}
		// Rubber band: about a tenth of the intended change, then back.
		const k = 0.14;
		const base = start ?? design;
		if (grip === 'corner') {
			give.w.set(((patch.w ?? base.w) - base.w) * k, { instant: true });
			give.h.set(((patch.h ?? base.h) - base.h) * k, { instant: true });
		} else give.r.set(((patch.round ?? base.round) - base.round) * k * 1.5, { instant: true });
		if (done) release();
	}

	function release() {
		give.w.target = 0;
		give.h.target = 0;
		give.r.target = 0;
		onlocked?.();
	}

	function move(e: PointerEvent) {
		if (!dragging) return;
		const p = toLocal(e);
		apply(dragging, patchFor(dragging, p.x, p.y), false);
	}

	function up(e: PointerEvent) {
		if (!dragging) return;
		const p = toLocal(e);
		apply(dragging, patchFor(dragging, p.x, p.y), true);
		dragging = null;
		start = null;
	}

	function key(grip: Grip, e: KeyboardEvent) {
		const d = e.shiftKey ? 0.15 : 0.05;
		let patch: Partial<Design> | null = null;
		if (grip === 'corner') {
			if (e.key === 'ArrowRight') patch = { w: clamp(design.w + d, LIMITS.min, LIMITS.max) };
			if (e.key === 'ArrowLeft') patch = { w: clamp(design.w - d, LIMITS.min, LIMITS.max) };
			if (e.key === 'ArrowUp') patch = { h: clamp(design.h + d, LIMITS.min, LIMITS.max) };
			if (e.key === 'ArrowDown') patch = { h: clamp(design.h - d, LIMITS.min, LIMITS.max) };
		} else {
			if (e.key === 'ArrowRight' || e.key === 'ArrowUp') patch = { round: clamp(design.round + d, 0, 1) };
			if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') patch = { round: clamp(design.round - d, 0, 1) };
		}
		if (!patch) return;
		e.preventDefault();
		if (locked) {
			// Push six steps' worth, so the give is visible, then let it spring back.
			start = { ...design };
			const big: Partial<Design> = {};
			if (patch.w !== undefined) big.w = design.w + (patch.w - design.w) * 6;
			if (patch.h !== undefined) big.h = design.h + (patch.h - design.h) * 6;
			if (patch.round !== undefined) big.round = design.round + (patch.round - design.round) * 6;
			apply(grip, big, true);
			start = null;
		} else onedit?.(patch, true);
	}

	const eye = $derived.by(() => {
		const m = Math.min(W, H) / B;
		const s = (10 + 15 * design.bold) * Math.max(0.7, m);
		return { s, dx: W * 0.2, y: -H * 0.1, r: s * 0.5 * clamp(design.round * 1.4, 0, 1) };
	});
	const rx = $derived(Math.min(R, W / 2, H / 2));
	const showHandles = $derived(editable);
	const corners = $derived([
		[-1, -1],
		[1, -1],
		[1, 1],
		[-1, 1]
	] as const);
	const rDot = $derived(Math.max(rx, 18) * 0.72);
</script>

<svg bind:this={svg} viewBox="-170 -170 340 340" class="creature" class:editing={!!dragging} role="img" aria-label={label}>
	<g transform="translate({lean} {bob}) rotate({rot}) scale({1 / sq} {sq})">
		<rect x={-W / 2} y={-H / 2} width={W} height={H} {rx} fill={fill} />
		{#if face === 'yours'}
			{#each [-1, 1] as side (side)}
				<rect
					x={side * eye.dx - eye.s / 2 + gx}
					y={eye.y - (eye.s * blink) / 2 + gy}
					width={eye.s}
					height={eye.s * blink}
					rx={eye.r * blink}
					fill={ink}
				/>
			{/each}
			<rect x={-W * 0.09 + gx * 0.5} y={H * 0.17 + gy * 0.3} width={W * 0.18} height={3 + mouth * 14} fill={ink} />
		{:else}
			{#each [-1, 1] as side (side)}
				<path d="M {side * W * 0.2 - 12} {-H * 0.06} q 12 {-16 * blink} 24 0" fill="none" stroke={ink} stroke-width="6" />
			{/each}
			<path d="M {-W * 0.2} {H * 0.12} q {W * 0.2} {H * 0.2 + mouth * 10} {W * 0.4} 0" fill="none" stroke={ink} stroke-width="6" />
		{/if}
	</g>

	{#if showHandles}
		<g class="handles" style:--hc={handleColor}>
			<rect class="box" x={-W / 2 - 10} y={-H / 2 - 10} width={W + 20} height={H + 20} />
			{#each corners as [sx, sy] (`${sx}${sy}`)}
				<g
					class="grip"
					role="slider"
					tabindex={sx === 1 && sy === 1 ? 0 : -1}
					aria-label="Stretch. Arrow keys change width and height."
					aria-valuetext="width {Math.round(design.w * 100)}%, height {Math.round(design.h * 100)}%"
					aria-valuenow={Math.round(design.w * 100)}
					onpointerdown={(e) => down('corner', e)}
					onpointermove={move}
					onpointerup={up}
					onpointercancel={up}
					onkeydown={(e) => key('corner', e)}
				>
					<rect class="hit" x={sx * (W / 2 + 10) - 22} y={sy * (H / 2 + 10) - 22} width="44" height="44" />
					<rect class="knob" x={sx * (W / 2 + 10) - 8} y={sy * (H / 2 + 10) - 8} width="16" height="16" />
				</g>
			{/each}
			<g
				class="grip"
				role="slider"
				tabindex="0"
				aria-label="Corners. Arrow keys make it rounder or sharper."
				aria-valuenow={Math.round(design.round * 100)}
				aria-valuemin={0}
				aria-valuemax={100}
				onpointerdown={(e) => down('radius', e)}
				onpointermove={move}
				onpointerup={up}
				onpointercancel={up}
				onkeydown={(e) => key('radius', e)}
			>
				<circle class="hit" cx={-W / 2 + rDot} cy={-H / 2 + rDot} r="22" />
				<circle class="dot" cx={-W / 2 + rDot} cy={-H / 2 + rDot} r="7" />
			</g>
		</g>
	{/if}
</svg>

<style>
	.creature {
		width: 100%;
		height: auto;
		overflow: visible;
		touch-action: none;
		user-select: none;
	}
	.box {
		fill: none;
		stroke: var(--hc);
		stroke-width: 1.5;
		vector-effect: non-scaling-stroke;
	}
	.grip {
		cursor: grab;
		outline: none;
	}
	.editing .grip {
		cursor: grabbing;
	}
	.hit {
		fill: transparent;
	}
	.knob {
		fill: var(--hc);
		stroke: #141414;
		stroke-width: 2;
	}
	.dot {
		fill: #141414;
		stroke: var(--hc);
		stroke-width: 3;
	}
	.grip:hover .knob,
	.grip:focus-visible .knob {
		fill: #e8ff00;
	}
	.grip:hover .dot,
	.grip:focus-visible .dot {
		fill: #e8ff00;
	}
	.grip:focus-visible .hit {
		stroke: var(--hc);
		stroke-width: 2;
	}
</style>
