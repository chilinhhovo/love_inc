<script lang="ts">
	import '@fontsource-variable/archivo/wdth.css';
	import '../app.css';

	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import Disclosure from '#lib/components/Disclosure.svelte';
	import { hydrate, persist, resetStory, story } from '#lib/story/state.svelte.ts';

	let { children } = $props();
	let ready = $state(false);

	onMount(() => {
		hydrate();
		if (page.url.searchParams.has('reset')) resetStory();
		ready = true;
	});

	// Choices are kept in this browser only.
	$effect(() => {
		JSON.stringify(story);
		if (ready) persist();
	});
</script>

{@render children()}
<Disclosure />
