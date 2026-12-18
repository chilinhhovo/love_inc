<script lang="ts">
	import { REPO_URL } from '#lib/config.ts';
	import { resetStory } from '#lib/story/state.svelte.ts';

	let cleared = $state(false);
	const safeguards = [
		['No personal information', 'The only thing typed is the character’s name. It stays in this browser. Every other choice is made by direct manipulation or from pre-written options.'],
		['Not an AI, not sentient', 'The companion is a fixed script and procedural geometry. The piece never suggests it is alive or aware.'],
		['No network', 'No analytics, tracking, external fonts or services. The piece works offline.'],
		['Local only', 'Choices are stored in this browser’s localStorage and can be cleared below.'],
		['Disclosed from the start', 'A fictional-simulation notice is visible on every screen.'],
		['No dependency by design', 'The piece takes three minutes, ends by stepping outside the fiction, and points to resources rather than back to the character.'],
		['About power, not users', 'It treats the people who value AI companionship with respect. The critique is of control, not of affection.'],
		['No claims about real companies', 'The piece is fiction and illustrates possible risks only. The resources name no companies and publish no scores.']
	];
</script>

<svelte:head><title>About · THIS IS NOT YOURS.</title></svelte:head>

<div class="wrap">
	<section class="res-intro">
		<p class="eyebrow">About the project</p>
		<h1>You made it. <em>You don’t own it.</em></h1>
		<p class="res-lede">
			<em>THIS IS NOT YOURS.</em> is an interactive artwork by Love, Inc., a fictional company created for a public-interest
			advocacy campaign about ownership, attachment and artificial relationships.
		</p>
	</section>

	<section class="res-section res-prose">
		<h2>Intent</h2>
		<p>
			The idea is simple. You make something personal, you come to feel it is yours, and then you discover that somebody else controls
			it. The piece does not explain this; it lets you do it. The handles you used to shape the character stop working. The memories
			you made are deleted or reduced to data. Some objects will not cross the line to your side, until the rules change.
		</p>
	</section>

	<section class="res-section">
		<h2>Safeguards</h2>
		<ul class="grid">
			{#each safeguards as [t, d] (t)}<li><h3>{t}</h3><p>{d}</p></li>{/each}
		</ul>
	</section>

	<section class="res-section res-prose" id="source">
		<h2>Source</h2>
		{#if REPO_URL}
			<p>The project is open source: <a href={REPO_URL} rel="noopener noreferrer">{REPO_URL}</a>.</p>
		{:else}
			<p>
				The project is structured for open-source release (code MIT, content CC BY 4.0). The public repository link will appear here
				once published. Maintainers: set <code>REPO_URL</code> in <code>src/lib/config.ts</code>.
			</p>
		{/if}
		<p>
			Built with SvelteKit and TypeScript as a fully static site. Five full-screen compositions advance only on visitor actions;
			the companion is procedural SVG, the type is a variable font animated per letter, and every line is a deterministic script. No API keys, no server.
		</p>
	</section>

	<section class="res-section reset">
		<div>
			<h2>Clear your choices</h2>
			<p class="fine">Removes everything this piece has stored in this browser.</p>
		</div>
		<button class="btn-line" onclick={() => { resetStory(); cleared = true; }}>{cleared ? 'Cleared' : 'Reset this browser'}</button>
	</section>
</div>

<style>
	.grid {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 1.6rem 1.4rem;
	}
	.grid li {
		border-top: 1px solid var(--charcoal);
		padding-top: 0.9rem;
	}
	h3 {
		font-size: 1.35rem;
		margin-bottom: 0.4rem;
	}
	.grid p {
		font-size: 0.9rem;
		color: var(--charcoal-soft);
	}
	.reset {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 1.5rem;
		flex-wrap: wrap;
	}
	.reset h2 {
		margin: 0;
	}
	@media (max-width: 900px) {
		.grid {
			grid-template-columns: 1fr 1fr;
		}
	}
	@media (max-width: 560px) {
		.grid {
			grid-template-columns: 1fr;
		}
	}
</style>
