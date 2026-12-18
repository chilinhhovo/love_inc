<!-- Shell for the resource pages: separate from the piece, plain and readable. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { REPO_URL } from '#lib/config.ts';

	let { children } = $props();

	const links = [
		{ href: resolve('/(resources)/charter'), label: 'Charter' },
		{ href: resolve('/(resources)/methodology'), label: 'Methodology' },
		{ href: resolve('/(resources)/toolkit'), label: 'Toolkit' },
		{ href: resolve('/(resources)/reading'), label: 'Reading' },
		{ href: resolve('/(resources)/about'), label: 'About' }
	];
</script>

<a class="skip-link" href="#content">Skip to content</a>

<header class="top">
	<div class="wrap inner">
		<a class="home" href={resolve('/')}>
			<span class="t">THIS IS NOT YOURS.</span>
			<span class="s">Love, Inc. · Return to the piece</span>
		</a>
		<nav aria-label="Resources">
			<ul>
				{#each links as l (l.href)}
					<li><a href={l.href} aria-current={page.url.pathname === l.href ? 'page' : undefined}>{l.label}</a></li>
				{/each}
			</ul>
		</nav>
	</div>
</header>

<main id="content" tabindex="-1">
	{@render children()}
</main>

<footer class="foot">
	<div class="wrap">
		<p>
			Love, Inc. is fictional. <em>THIS IS NOT YOURS.</em> is a public-interest advocacy project. It illustrates
			possible risks; it does not document the practices of any specific company.
		</p>
		<p class="small">
			Code MIT · Content CC BY 4.0 ·
			{#if REPO_URL}<a href={REPO_URL} rel="noopener noreferrer">Source code</a>{:else}<a href="{resolve('/(resources)/about')}#source">Source code</a>{/if}
		</p>
	</div>
</footer>

<style>
	.top {
		background: var(--black);
		color: var(--white);
	}
	.inner {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 1.5rem;
		flex-wrap: wrap;
		padding-block: 0.9rem;
	}
	.home {
		display: grid;
		text-decoration: none;
		line-height: 1;
		gap: 0.25rem;
	}
	.home .t {
		font-size: 1.5rem;
		font-weight: 900;
		font-stretch: 75%;
		letter-spacing: -0.01em;
	}
	.home .s {
		font-size: 0.66rem;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		opacity: 0.7;
	}
	.home:hover .t {
		color: var(--acid);
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-wrap: wrap;
		gap: 0.2rem 1.4rem;
	}
	nav a {
		font-size: 0.78rem;
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		text-decoration: none;
		border-bottom: 3px solid transparent;
		padding-bottom: 0.15rem;
	}
	nav a:hover,
	nav a[aria-current='page'] {
		border-bottom-color: var(--acid);
	}
	main {
		display: block;
		min-height: 60vh;
	}
	main:focus {
		outline: none;
	}
	.foot {
		margin-top: 5rem;
		background: var(--black);
		color: rgb(244 243 237 / 0.75);
		padding-block: 2.5rem 5rem;
		font-size: 0.85rem;
	}
	.foot p {
		max-width: 60ch;
	}
	.small {
		font-size: 0.76rem;
	}

	/* Shared typography for resource pages */
	:global(.res-intro) {
		padding-block: clamp(3rem, 7vw, 6rem) clamp(2rem, 4vw, 3rem);
		display: grid;
		gap: 1.1rem;
		max-width: 64rem;
	}
	:global(.res-intro h1) {
		font-size: clamp(3rem, 8vw, 7.5rem);
		font-weight: 900;
		font-stretch: 72%;
		line-height: 0.86;
		text-transform: uppercase;
	}
	:global(.res-intro h1 em) {
		color: var(--blue);
		font-style: normal;
	}
	:global(.res-lede) {
		font-size: clamp(1.2rem, 1.9vw, 1.55rem);
		font-weight: 600;
		line-height: 1.3;
		margin: 0;
		max-width: 46rem;
	}
	:global(.res-section) {
		padding-block: clamp(2rem, 4vw, 3rem);
		border-top: 3px solid var(--black);
	}
	:global(.res-section h2) {
		font-size: clamp(1.8rem, 3.4vw, 3rem);
		font-weight: 900;
		font-stretch: 75%;
		text-transform: uppercase;
		margin-bottom: 1rem;
	}
	:global(.res-section h3) {
		font-weight: 850;
		font-stretch: 80%;
	}
	:global(.res-prose) {
		max-width: 42rem;
	}
	:global(.res-prose p),
	:global(.res-prose li) {
		font-size: 1.02rem;
	}
	:global(.btn-line) {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		background: none;
		border: 2px solid var(--black);
		border-radius: 0;
		padding: 0.5rem 0.9rem;
		font-size: 0.78rem;
		font-weight: 800;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		text-decoration: none;
		color: var(--black);
	}
	:global(.btn-line:hover) {
		background: var(--black);
		color: var(--white);
	}
	:global(.btn-solid) {
		background: var(--black);
		color: var(--white);
	}
	:global(.btn-solid:hover) {
		background: var(--blue);
		border-color: var(--blue);
	}
</style>
