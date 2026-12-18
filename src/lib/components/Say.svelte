<!-- What the companion says: a hard slab, typed out. Announced politely to screen readers. -->
<script lang="ts">
	import { motion } from '#lib/utils/motion.svelte.ts';

	interface Props {
		text: string;
		/** Slab colour and text colour. */
		bg?: string;
		fg?: string;
		who?: string;
	}
	let { text, bg = '#141414', fg = '#F4F3ED', who = '' }: Props = $props();

	let shown = $state('');

	$effect(() => {
		const full = text;
		if (motion.reduced || !full) {
			shown = full;
			return;
		}
		shown = '';
		let i = 0;
		const id = setInterval(() => {
			i += 1;
			shown = full.slice(0, i);
			if (i >= full.length) clearInterval(id);
		}, 28);
		return () => clearInterval(id);
	});
</script>

<div class="say" style:--bg={bg} style:--fg={fg} class:empty={!text}>
	{#if who}<span class="who">{who}</span>{/if}
	<p aria-hidden="true">{shown}<span class="caret"></span></p>
	<p class="visually-hidden" aria-live="polite">{text}</p>
</div>

<style>
	.say {
		display: inline-grid;
		gap: 0.25rem;
		background: var(--bg);
		color: var(--fg);
		padding: 0.6rem 0.8rem 0.7rem;
		max-width: min(22rem, 80vw);
		transition: opacity 0.2s;
	}
	.say.empty {
		opacity: 0;
	}
	.who {
		font-size: 0.62rem;
		font-weight: 600;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		opacity: 0.6;
	}
	p {
		margin: 0;
		font-size: clamp(1rem, 1.6vw, 1.35rem);
		font-weight: 800;
		font-stretch: 85%;
		line-height: 1.05;
		text-transform: uppercase;
		letter-spacing: 0.005em;
	}
	.caret {
		display: inline-block;
		width: 0.5em;
		height: 0.85em;
		margin-left: 0.1em;
		vertical-align: -0.05em;
		background: currentColor;
		animation: blink 0.9s steps(1) infinite;
	}
	@keyframes blink {
		50% {
			opacity: 0;
		}
	}
</style>
