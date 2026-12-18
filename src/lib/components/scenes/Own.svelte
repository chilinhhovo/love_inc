<!-- 04 · A RELATIONSHIP. SOMEONE ELSE'S PROPERTY. Drag the pieces to your side. Most will not come. -->
<script lang="ts">
	import Board from '../Board.svelte';
	import Headline from '../Headline.svelte';
	import { own } from '#lib/story/script.ts';
	import { story } from '#lib/story/state.svelte.ts';

	let { onnext }: { onnext: () => void } = $props();

	const ready = $derived(story.tried.length >= 2);
</script>

<section class="scene" aria-labelledby="own-h">
	<div class="board">
		<Board>
			{#snippet backdrop()}<Headline id="own-h" lines={own.headline} class="own-hl" delay={150} />{/snippet}
		</Board>
	</div>
	<p class="hint label" class:gone={story.tried.length > 0} aria-hidden={story.tried.length > 0}>{own.hint} →</p>
	{#if ready}
		<div class="next"><button class="go" onclick={onnext}>{own.next}</button></div>
	{/if}
</section>

<style>
	.scene {
		position: relative;
		height: 100svh;
		min-height: 560px;
		overflow: hidden;
		background: var(--black);
	}
	.board {
		position: absolute;
		inset: 0;
		--label-top: 3.4rem;
	}
	.scene :global(.own-hl) {
		position: absolute;
		left: var(--gutter);
		bottom: calc(var(--gutter) + 0.4rem);
		--size: min(7.6vw, 14svh);
		color: var(--white);
		mix-blend-mode: difference;
		z-index: 1;
		opacity: 0.92;
	}
	.hint {
		position: absolute;
		left: 50%;
		top: calc(3.4rem + min(6.5vw, 7rem) * 0.9 + 0.6rem);
		margin: 0 0 0 2vw;
		background: var(--acid);
		color: var(--black);
		padding: 0.35rem 0.55rem;
		z-index: 4;
		transition: opacity 0.4s;
	}
	.hint.gone {
		opacity: 0;
	}
	.next {
		position: absolute;
		right: var(--gutter);
		bottom: var(--gutter);
		z-index: 9;
	}
	.next .go {
		background: var(--acid);
		color: var(--black);
	}
	@media (max-width: 760px) {
		.scene :global(.own-hl) {
			--size: 7.1vw;
			bottom: auto;
			top: 50%;
			transform: translateY(-50%);
		}
		.hint {
			left: auto;
			right: var(--gutter);
			top: auto;
			bottom: calc(50% + 0.6rem);
		}
		.next {
			bottom: 3.6rem;
		}
	}
</style>
