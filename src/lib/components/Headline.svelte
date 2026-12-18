<!--
  Kinetic headline. Each letter is an instance of a variable font:
  near the pointer it thins and widens, as if the words lean towards you.
  With alive={false} the type holds still, whatever you do.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { motion } from '#lib/utils/motion.svelte.ts';

	interface Props {
		lines: string[];
		tag?: 'h1' | 'h2' | 'p';
		alive?: boolean;
		/** Delay before the lines slam in, ms. */
		delay?: number;
		id?: string;
		class?: string;
	}
	let { lines, tag = 'h2', alive = true, delay = 0, id, class: cls = '' }: Props = $props();

	let root: HTMLElement;
	let letters: HTMLElement[] = [];
	let centres: { x: number; y: number }[] = [];

	function measure() {
		letters = Array.from(root.querySelectorAll<HTMLElement>('.ch'));
		centres = letters.map((el) => {
			const r = el.getBoundingClientRect();
			return { x: r.left + r.width / 2 + scrollX, y: r.top + r.height / 2 + scrollY };
		});
	}

	onMount(() => {
		let raf = 0;
		let p: { x: number; y: number } | null = null;
		const paint = () => {
			raf = 0;
			if (!letters.length) measure();
			const reach = Math.max(innerWidth, innerHeight) * 0.28;
			letters.forEach((el, i) => {
				let k = 0;
				if (p && alive && !motion.reduced) {
					const c = centres[i];
					const d = Math.hypot(c.x - p.x, c.y - p.y);
					k = Math.max(0, 1 - d / reach);
					k = k * k * (3 - 2 * k);
				}
				el.style.fontWeight = String(Math.round(900 - 640 * k));
				el.style.fontStretch = `${Math.round(78 + 30 * k)}%`;
			});
		};
		const move = (e: PointerEvent) => {
			p = { x: e.clientX + scrollX, y: e.clientY + scrollY };
			if (!raf) raf = requestAnimationFrame(paint);
		};
		const ro = new ResizeObserver(() => {
			measure();
			paint();
		});
		ro.observe(root);
		// Re-measure once the entrance has settled.
		const t = setTimeout(measure, delay + 1200);
		window.addEventListener('pointermove', move, { passive: true });
		window.addEventListener('scroll', measure, { passive: true });
		return () => {
			clearTimeout(t);
			cancelAnimationFrame(raf);
			ro.disconnect();
			window.removeEventListener('pointermove', move);
			window.removeEventListener('scroll', measure);
		};
	});

	$effect(() => {
		// Freeze immediately when the type is taken away from the visitor.
		if (!alive && letters.length) {
			for (const el of letters) {
				el.style.fontWeight = '900';
				el.style.fontStretch = '78%';
			}
		}
	});
</script>

<svelte:element this={tag} bind:this={root} {id} class="headline {cls}" aria-label={lines.join(' ')}>
	{#each lines as line, li (li)}
		<span class="line" aria-hidden="true">
			<span class="in" style:animation-delay="{delay + li * 90}ms">
				{#each Array.from(line) as ch, ci (ci)}<span class="ch">{ch === ' ' ? ' ' : ch}</span>{/each}
			</span>
		</span>
	{/each}
</svelte:element>

<style>
	.headline {
		margin: 0;
		font-family: var(--sans);
		font-size: var(--size, 14vw);
		font-weight: 900;
		font-stretch: 78%;
		line-height: 0.8;
		letter-spacing: -0.035em;
		text-transform: uppercase;
		pointer-events: none;
		user-select: none;
	}
	.line {
		display: block;
		overflow: hidden;
		padding-block: 0.03em 0.05em;
		margin-block: -0.03em -0.05em;
	}
	.in {
		display: block;
		white-space: nowrap;
		animation: slam 0.7s var(--snap) both;
	}
	.ch {
		display: inline-block;
		font-weight: 900;
		font-stretch: 78%;
		transition:
			font-weight 0.18s linear,
			font-stretch 0.18s linear;
	}
	@keyframes slam {
		from {
			transform: translateY(105%);
		}
		to {
			transform: none;
		}
	}
</style>
