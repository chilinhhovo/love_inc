<script lang="ts">
	import { categories, maxScore, methodologyMarkdown, scoreLabel } from '#lib/data/tracker.ts';
	import { download } from '#lib/utils/download.ts';
</script>

<svelte:head><title>Evaluating AI companion products · methodology</title></svelte:head>

<div class="wrap">
	<section class="res-intro">
		<p class="eyebrow">Methodology</p>
		<h1>How to evaluate <em>real companion products.</em></h1>
		<p class="res-lede">
			Six questions any AI companion provider should be able to answer, scored from public evidence. Use it for journalism,
			research, teaching or consumer advocacy.
		</p>
		<div class="btns">
			<button class="btn-line btn-solid" onclick={() => download('companion-accountability-methodology.md', methodologyMarkdown(), 'text/markdown')}>Download methodology</button>
		</div>
	</section>

	<section class="res-section" aria-labelledby="cat-h">
		<h2 id="cat-h">Six categories</h2>
		<p class="fine">Each category is scored 0 (absent) to 3 (strong). Maximum {maxScore}. Grades: A ≥ 80%, B ≥ 60%, C ≥ 40%, D ≥ 20%, F &lt; 20%.</p>
		<div class="cats">
			{#each categories as c, i (c.id)}
				<details open={i === 0}>
					<summary><span class="n">0{i + 1}</span><span class="name">{c.name}</span><span class="q">{c.question}</span></summary>
					<ol class="levels">
						{#each c.criteria as cr, s}<li><span class="lvl">{s} · {scoreLabel[s]}</span>{cr}</li>{/each}
					</ol>
				</details>
			{/each}
		</div>
	</section>

	<section class="res-section res-prose" aria-labelledby="ev-h">
		<h2 id="ev-h">Evidence rules</h2>
		<ul>
			<li>Score only from evidence a member of the public can verify: terms of service, privacy policies, help documentation, pricing pages, and reproducible walkthroughs of sign-up, update, export and deletion.</li>
			<li>Record the date and source of every observation. Terms change.</li>
			<li>Never create accounts under false identities or enter real personal information.</li>
			<li>Never publish other people’s conversations.</li>
			<li>Offer every company a right of reply before publishing, and publish their response.</li>
		</ul>
	</section>
</div>

<style>
	.btns {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem;
		margin-top: 0.5rem;
	}
	.cats {
		border-top: 1px solid var(--charcoal);
		margin-top: 1.5rem;
	}
	details {
		border-bottom: 1px solid var(--line);
	}
	summary {
		display: grid;
		grid-template-columns: 2.5rem 1fr 1.3fr;
		gap: 1.2rem;
		padding: 1.1rem 0;
		cursor: pointer;
		list-style: none;
		align-items: baseline;
	}
	summary::-webkit-details-marker {
		display: none;
	}
	.n {
		font-size: 0.76rem;
		color: var(--burgundy);
	}
	.name {
		font-family: var(--serif);
		font-size: 1.45rem;
		line-height: 1.1;
	}
	.q {
		color: var(--charcoal-soft);
		font-size: 0.92rem;
	}
	.levels {
		list-style: none;
		padding: 0;
		margin: 0 0 1.4rem 3.7rem;
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 1rem;
	}
	.levels li {
		display: grid;
		gap: 0.3rem;
		align-content: start;
		font-size: 0.86rem;
		color: var(--charcoal-soft);
		border-top: 2px solid var(--cream-deep);
		padding-top: 0.6rem;
	}
	.levels li:last-child {
		border-top-color: var(--burgundy);
	}
	.lvl {
		font-size: 0.68rem;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--charcoal);
	}
	@media (max-width: 800px) {
		summary {
			grid-template-columns: 2rem 1fr;
		}
		.q {
			grid-column: 2;
		}
		.levels {
			grid-template-columns: 1fr 1fr;
			margin-left: 0;
		}
	}
</style>
