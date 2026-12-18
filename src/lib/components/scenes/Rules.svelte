<!-- 05 · IT DOESN'T HAVE TO BE THIS WAY. Switch on a rule; watch what comes back to your side. -->
<script lang="ts">
	import Board from '../Board.svelte';
	import Headline from '../Headline.svelte';
	import { protections, rules, type ObjectId, type ProtectionId } from '#lib/story/script.ts';
	import { story } from '#lib/story/state.svelte.ts';

	let { onnext }: { onnext: () => void } = $props();

	const unlocked = $derived<ObjectId[]>(protections.filter((p) => story.protections.includes(p.id)).flatMap((p) => p.restores));

	function toggle(id: ProtectionId) {
		const i = story.protections.indexOf(id);
		if (i >= 0) story.protections.splice(i, 1);
		else story.protections.push(id);
	}
	const count = $derived(story.protections.length);
</script>

<section class="scene" aria-labelledby="rules-h">
	<Headline id="rules-h" lines={rules.headline} class="hl" />

	<div class="body">
		<ol class="rules">
			{#each protections as p, i (p.id)}
				{@const on = story.protections.includes(p.id)}
				<li>
					<button role="switch" aria-checked={on} class:on onclick={() => toggle(p.id)}>
						<span class="n">{String(i + 1).padStart(2, '0')}</span>
						<span class="t">{p.title}</span>
						<span class="sw" aria-hidden="true"><i></i></span>
					</button>
				</li>
			{/each}
		</ol>

		<div class="board">
			<Board {unlocked} compact />
		</div>
	</div>

	<div class="foot">
		<p class="count label" aria-live="polite">{count} of 4 rules changed</p>
		<button class="go" disabled={count === 0} onclick={onnext}>{rules.next}</button>
	</div>
</section>

<style>
	.scene {
		position: relative;
		min-height: 100svh;
		background: var(--acid);
		color: var(--black);
		display: grid;
		grid-template-rows: auto 1fr auto;
		padding: calc(3.2rem + 1vh) var(--gutter) var(--gutter);
		gap: clamp(0.8rem, 2vh, 1.6rem);
	}
	.scene :global(.hl) {
		--size: min(9.6vw, 13svh);
		color: var(--black);
	}
	.body {
		display: grid;
		grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
		gap: var(--gutter);
		min-height: 0;
	}
	.rules {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		align-content: start;
		border-top: 3px solid var(--black);
	}
	.rules button {
		appearance: none;
		width: 100%;
		border: 0;
		border-bottom: 3px solid var(--black);
		border-radius: 0;
		background: none;
		padding: 0.8rem 0.2rem;
		display: grid;
		grid-template-columns: 2.2rem 1fr auto;
		gap: 0.8rem;
		align-items: center;
		text-align: left;
		transition: background 0.12s;
	}
	.rules button:hover {
		background: rgb(20 20 20 / 0.08);
	}
	.rules button.on {
		background: var(--black);
		color: var(--acid);
	}
	.rules button:focus-visible {
		outline: 3px solid var(--black);
		outline-offset: 2px;
	}
	.n {
		font-size: 0.8rem;
		font-weight: 700;
		align-self: start;
		padding-top: 0.25rem;
	}
	.t {
		font-size: clamp(1.1rem, 1.9vw, 1.9rem);
		font-weight: 850;
		font-stretch: 78%;
		line-height: 0.98;
		text-transform: uppercase;
	}
	.sw {
		width: 3.2rem;
		height: 1.6rem;
		border: 3px solid currentColor;
		position: relative;
	}
	.sw i {
		position: absolute;
		top: 2px;
		left: 2px;
		width: calc(50% - 4px);
		bottom: 2px;
		background: currentColor;
		transition: left 0.25s var(--snap);
	}
	.on .sw i {
		left: calc(50% + 2px);
	}
	.board {
		position: relative;
		min-height: 340px;
		outline: 3px solid var(--black);
	}
	.foot {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 1rem;
	}
	.count {
		margin: 0;
	}
	@media (max-width: 860px) {
		.scene :global(.hl) {
			--size: 14vw;
		}
		.body {
			grid-template-columns: 1fr;
		}
		.board {
			min-height: 0;
			height: 120vw;
			max-height: 80svh;
		}
	}
</style>
