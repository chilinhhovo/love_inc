<script lang="ts">
	import { protections } from '#lib/story/script.ts';
	import { story } from '#lib/story/state.svelte.ts';

	const clauses: Record<string, string[]> = {
		memories: [
			'Shared memories, including conversation history and anything a companion has learned about its user, are available to that user in full, at any time.',
			'They can be exported in an open, documented format, free of charge, on every plan and after cancellation.',
			'Access is never reduced, summarised or withdrawn as a commercial lever.'
		],
		transparency: [
			'Material changes to a companion’s personality, memory or behaviour are announced in advance, in plain language.',
			'Users are told what will change and why, and are offered a reasonable period in which to keep the previous version or to leave with their data.',
			'Changes are never presented as continuity when they are not.'
		],
		manipulation: [
			'Companions do not use affection, guilt, jealousy, flattery or urgency to prompt purchases, upgrades, renewals or engagement targets.',
			'Commercial messages are clearly separated from companion dialogue and labelled as such.',
			'Providers publish their safeguards and submit them to independent review.'
		],
		leave: [
			'Leaving is as simple as joining, and does not require a conversation with the companion.',
			'No pleading, threats of loss or “win-back” messages written in the companion’s voice.',
			'If a product is discontinued, users receive meaningful notice, their memories, and an honest ending.'
		]
	};
</script>

<svelte:head><title>A proposed charter for artificial relationships</title></svelte:head>

<div class="wrap">
	<section class="res-intro">
		<p class="eyebrow">Proposal for public discussion</p>
		<h1>A charter for <em>artificial relationships.</em></h1>
		<p class="res-lede">
			People form real attachments to AI companions. Those attachments deserve protections that do not depend on the goodwill,
			pricing or product roadmap of the company that runs them.
		</p>
	</section>

	{#each protections as p, i (p.id)}
		<section class="res-section article" aria-labelledby="art-{p.id}">
			<p class="num">Article {['I', 'II', 'III', 'IV'][i]}</p>
			<div>
				<h2 id="art-{p.id}">{p.title}{#if story.protections.includes(p.id)}<span class="yours">You switched this on</span>{/if}</h2>
				<p class="summary">{p.text}</p>
				<ol>
					{#each clauses[p.id] as c}<li>{c}</li>{/each}
				</ol>
			</div>
		</section>
	{/each}

	<section class="res-section res-prose">
		<h2>What this charter is</h2>
		<p>
			A proposal written alongside a work of fiction, offered for debate by the public, researchers, regulators and companies. It
			is not legal advice and does not describe any existing law. Adapt it freely under CC BY 4.0.
		</p>
	</section>
</div>

<style>
	.article {
		display: grid;
		grid-template-columns: 9rem 1fr;
		gap: 2rem;
	}
	.num {
		font-family: var(--serif);
		font-style: italic;
		font-size: 1.3rem;
		color: var(--rose-ink);
		margin: 0.4rem 0 0;
	}
	.yours {
		display: inline-block;
		margin-left: 0.8rem;
		vertical-align: middle;
		font-family: var(--sans);
		font-size: 0.66rem;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--burgundy);
		border: 1px solid var(--burgundy);
		border-radius: 999px;
		padding: 0.2rem 0.55rem;
	}
	.summary {
		font-family: var(--serif);
		font-size: 1.3rem;
		line-height: 1.35;
		max-width: 40rem;
	}
	ol {
		max-width: 40rem;
		padding-left: 1.2rem;
		color: var(--charcoal-soft);
		display: grid;
		gap: 0.5rem;
	}
	@media (max-width: 700px) {
		.article {
			grid-template-columns: 1fr;
			gap: 0.5rem;
		}
	}
</style>
