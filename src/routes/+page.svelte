<!--
  THIS IS NOT YOURS. A sequence of full-screen compositions.
  Each one advances only when the visitor does something. No scrolling narrative.
-->
<script lang="ts">
	import { tick } from 'svelte';
	import Make from '#lib/components/scenes/Make.svelte';
	import Know from '#lib/components/scenes/Know.svelte';
	import Lose from '#lib/components/scenes/Lose.svelte';
	import Own from '#lib/components/scenes/Own.svelte';
	import Rules from '#lib/components/scenes/Rules.svelte';
	import End from '#lib/components/scenes/End.svelte';
	import { boot, resetStory, story, STAGES } from '#lib/story/state.svelte.ts';
	import { motion, wait } from '#lib/utils/motion.svelte.ts';

	const fields = ['var(--blue)', 'var(--white)', 'var(--white)', 'var(--black)', 'var(--acid)', 'var(--black)'];
	const names = ['THIS IS YOURS.', 'IT KNOWS YOU.', 'UPDATE COMPLETE.', 'WHO OWNS WHAT?', 'CHANGE THE RULES.', ''];
	/** Ink for the top bar, left and right, per stage. */
	const inks = [
		['var(--white)', 'var(--white)'],
		['var(--black)', 'var(--black)'],
		['var(--black)', 'var(--black)'],
		['var(--black)', 'var(--white)'],
		['var(--black)', 'var(--black)'],
		['var(--white)', 'var(--white)']
	];

	let wipe = $state<{ color: string; phase: 'in' | 'out' } | null>(null);
	let run = $state(0);
	let main: HTMLElement;

	const stage = $derived(Math.min(Math.max(story.stage, 0), STAGES.length - 1));

	async function go(next: number) {
		const abrupt = next === 2 || motion.reduced;
		if (!abrupt) {
			wipe = { color: fields[next], phase: 'in' };
			await wait(420);
		}
		story.stage = next;
		window.scrollTo({ top: 0, behavior: 'instant' });
		await tick();
		main?.focus({ preventScroll: true });
		if (!abrupt) {
			wipe = { color: fields[next], phase: 'out' };
			await wait(420);
			wipe = null;
		}
	}

	async function restart() {
		resetStory();
		run++;
		await go(0);
	}
</script>

<svelte:head>
	<title>THIS IS NOT YOURS. · Love, Inc.</title>
	<meta name="description" content="An interactive artwork about ownership, attachment and artificial relationships. You make something, you love it, and someone else controls it. A fictional simulation by Love, Inc." />
	<meta name="theme-color" content="#233CFF" />
</svelte:head>

{#if stage < 5}
	<button class="skip-link" onclick={() => go(5)}>Skip to the ending</button>
{/if}

<header class="bar" class:static={stage === 5} style:--l={inks[stage][0]} style:--r={inks[stage][1]}>
	<p class="brand"><strong>LOVE, INC.</strong> <span>THIS IS NOT YOURS.</span></p>
	{#if stage < 5}
		<ol class="where" aria-label="Part {stage + 1} of 5: {names[stage]}">
			{#each names.slice(0, 5) as n, i (i)}
				<li class:done={i < stage} class:now={i === stage} aria-hidden="true"></li>
			{/each}
		</ol>
	{/if}
</header>

<main bind:this={main} tabindex="-1" data-stage={STAGES[stage]}>
	{#if boot.ready}
		{#key `${run}-${stage}`}
			{#if stage === 0}<Make onnext={() => go(1)} />
			{:else if stage === 1}<Know onnext={() => go(2)} />
			{:else if stage === 2}<Lose onnext={() => go(3)} />
			{:else if stage === 3}<Own onnext={() => go(4)} />
			{:else if stage === 4}<Rules onnext={() => go(5)} />
			{:else}<End onrestart={restart} />{/if}
		{/key}
	{:else}
		<div class="loading" aria-hidden="true"></div>
	{/if}
</main>

{#if wipe}
	<div class="wipe {wipe.phase}" style:--c={wipe.color} aria-hidden="true"></div>
{/if}

<style>
	main {
		display: block;
	}
	main:focus {
		outline: none;
	}
	.loading {
		height: 100svh;
		background: var(--blue);
	}
	.bar {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		z-index: 60;
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0.9rem var(--gutter);
		pointer-events: none;
		font-size: 0.72rem;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}
	.bar.static {
		position: absolute;
	}
	.bar p {
		margin: 0;
	}
	.brand {
		color: var(--l);
		display: flex;
		gap: 1rem;
	}
	.brand strong {
		font-weight: 900;
	}
	.where {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		align-items: center;
		gap: 0.45rem;
		color: var(--r);
	}
	.where li {
		width: 0.7rem;
		height: 0.7rem;
		border-radius: 50%;
		border: 2px solid currentColor;
		transition:
			background 0.3s,
			transform 0.3s var(--out);
	}
	.where li.done {
		background: currentColor;
	}
	.where li.now {
		background: currentColor;
		transform: scale(1.45);
	}
	.wipe {
		position: fixed;
		inset: 0;
		z-index: 95;
		background: var(--c);
		pointer-events: none;
	}
	.wipe.in {
		animation: wipe-in 0.42s var(--snap) both;
	}
	.wipe.out {
		animation: wipe-out 0.42s var(--snap) both;
	}
	@keyframes wipe-in {
		from {
			clip-path: inset(0 0 0 100%);
		}
		to {
			clip-path: inset(0 0 0 0);
		}
	}
	@keyframes wipe-out {
		from {
			clip-path: inset(0 0 0 0);
		}
		to {
			clip-path: inset(0 100% 0 0);
		}
	}
	@media (max-width: 520px) {
		.brand span {
			display: none;
		}
	}
</style>
