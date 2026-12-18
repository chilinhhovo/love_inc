<script lang="ts">
	import { resolve } from '$app/paths';
	import { resources, posterSvg, posterIds } from '#lib/data/toolkit.ts';
	import { download } from '#lib/utils/download.ts';

	const groups = [...new Set(resources.map((r) => r.group))];
	const downloadAll = () => resources.forEach((r) => download(r.filename, r.content(), r.mime));
</script>

<svelte:head><title>Exhibition toolkit · THIS IS NOT YOURS.</title></svelte:head>

<div class="wrap">
	<section class="res-intro">
		<p class="eyebrow">Open exhibition toolkit</p>
		<h1>Bring the piece to <em>your audience.</em></h1>
		<p class="res-lede">
			For museums, universities and digital-rights organisations: the full script, posters, an installation guide, discussion
			prompts, the charter and the assessment method. Free to use and adapt.
		</p>
		<div><button class="btn-line btn-solid" onclick={downloadAll}>Download everything</button></div>
	</section>

	{#each groups as g (g)}
		<section class="res-section" aria-labelledby="g-{g}">
			<h2 id="g-{g}">{g}</h2>
			{#if g === 'The piece'}
				<div class="posters">
					{#each posterIds as id (id)}
						{@const r = resources.find((x) => x.id === `poster-${id}`)!}
						<figure>
							<div class="poster" aria-hidden="true">{@html posterSvg(id)}</div>
							<figcaption>
								<span>{r.title}</span>
								<button class="linkish" onclick={() => download(r.filename, r.content(), r.mime)}>SVG</button>
							</figcaption>
						</figure>
					{/each}
				</div>
			{/if}
			<div class="items">
				{#each resources.filter((r) => r.group === g && !r.id.startsWith('poster-')) as r (r.id)}
					<article class="item">
						<h3>{r.title}</h3>
						<p class="desc">{r.description}</p>
						<p class="file">{r.filename}</p>
						{#if r.preview}
							<details>
								<summary>Preview</summary>
								<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
								<pre tabindex="0" role="region" aria-label="{r.title} preview">{r.content()}</pre>
							</details>
						{/if}
					</article>
				{/each}
			</div>
		</section>
	{/each}

	<section class="res-section res-prose" aria-labelledby="repro-h">
		<h2 id="repro-h">Reproduce it</h2>
		<ol>
			<li>Get the source (see <a href="{resolve('/(resources)/about')}#source">About · Source</a>).</li>
			<li>Run <code>npm install</code> then <code>npm run build</code>. The <code>build/</code> folder is static and works offline.</li>
			<li>All words live in <code>src/lib/story/script.ts</code>. Translate or adapt without touching the scenes.</li>
			<li>Install on a kiosk; reset between visitors with <code>?reset</code>. Keep the fictional-simulation notice visible.</li>
		</ol>
	</section>
</div>

<style>
	.posters {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 1.2rem;
		margin-bottom: 1.5rem;
	}
	figure {
		margin: 0;
	}
	.poster {
		border: 1px solid var(--line);
		box-shadow: 0 16px 30px -24px rgb(43 39 40 / 0.45);
	}
	.poster :global(svg) {
		width: 100%;
		height: auto;
	}
	figcaption {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		margin-top: 0.6rem;
		font-size: 0.8rem;
		color: var(--charcoal-soft);
	}
	.linkish {
		background: none;
		border: 0;
		padding: 0;
		color: var(--burgundy);
		text-decoration: underline;
		font-size: 0.8rem;
	}
	.items {
		display: grid;
		gap: 0.8rem;
	}
	.item {
		background: var(--paper);
		border: 1px solid var(--line);
		padding: 1.2rem 1.4rem;
	}
	h3 {
		font-size: 1.5rem;
		margin-bottom: 0.25rem;
	}
	.desc {
		color: var(--charcoal-soft);
		font-size: 0.92rem;
		margin-bottom: 0.25rem;
	}
	.file {
		font-family: ui-monospace, 'SF Mono', Menlo, monospace;
		font-size: 0.74rem;
		color: var(--ash);
		margin: 0;
	}
	details {
		margin-top: 0.9rem;
		border-top: 1px solid var(--line);
		padding-top: 0.7rem;
	}
	summary {
		cursor: pointer;
		font-size: 0.74rem;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--charcoal-soft);
	}
	pre {
		margin: 0.8rem 0 0;
		max-height: 340px;
		overflow: auto;
		background: var(--cream);
		padding: 1rem;
		font-size: 0.76rem;
		line-height: 1.55;
		white-space: pre-wrap;
		border: 1px solid var(--line);
	}
	code {
		font-size: 0.9em;
	}
	@media (max-width: 760px) {
		.posters {
			grid-template-columns: 1fr 1fr;
		}
	}
</style>
