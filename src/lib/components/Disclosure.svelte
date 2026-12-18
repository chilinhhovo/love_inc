<!-- Persistent disclosure: visible on every screen, from first to last. -->
<script lang="ts">
	import { resolve } from '$app/paths';

	let open = $state(false);
</script>

<aside class="disclosure" aria-label="About this simulation">
	{#if open}
		<div class="panel" id="disclosure-panel">
			<p>
				This is a fictional simulation. Love, Inc. does not exist. The companion is not alive, not sentient and not an AI: every word
				it says is pre-written. What you make, name and choose stays in this browser.
			</p>
			<a href={resolve('/(resources)/about')}>About the project</a>
		</div>
	{/if}
	<button aria-expanded={open} aria-controls="disclosure-panel" onclick={() => (open = !open)}>
		<span class="sq" aria-hidden="true"></span>Fictional simulation
	</button>
</aside>

<style>
	.disclosure {
		position: fixed;
		right: 0;
		bottom: 0;
		z-index: 80;
		display: grid;
		justify-items: end;
		max-width: min(340px, 100vw);
	}
	button {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		background: var(--black);
		color: var(--white);
		border: 0;
		border-radius: 0;
		padding: 0.45rem 0.7rem;
		font-size: 0.66rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		box-shadow: inset 0 0 0 1px rgb(244 243 237 / 0.25);
	}
	button:focus-visible {
		outline: 3px solid var(--acid);
		outline-offset: -3px;
	}
	.sq {
		width: 7px;
		height: 7px;
		background: var(--acid);
	}
	.panel {
		background: var(--black);
		color: var(--white);
		padding: 0.9rem 1rem;
		font-size: 0.8rem;
		line-height: 1.45;
		box-shadow: inset 0 0 0 1px rgb(244 243 237 / 0.25);
	}
	.panel p {
		margin: 0 0 0.6rem;
	}
	.panel a {
		color: var(--acid);
		font-weight: 700;
	}
</style>
