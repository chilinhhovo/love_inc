<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
</script>

<svelte:head><title>Not here · THIS IS NOT YOURS.</title></svelte:head>

<main class="err">
	<p class="eyebrow">{page.status}</p>
	<h1>This isn’t available any more.</h1>
	<p>Some things don’t stay where you left them.</p>
	<a href={resolve('/')}>Return to the piece</a>
</main>

<style>
	.err {
		min-height: 100vh;
		display: grid;
		place-content: center;
		justify-items: center;
		text-align: center;
		gap: 1rem;
		padding: var(--gutter);
	}
	h1 {
		font-size: clamp(2.2rem, 5vw, 4rem);
	}
	a {
		color: var(--burgundy);
	}
</style>
