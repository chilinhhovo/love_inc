<!--
  The relationship as a composition: the companion in the middle, shared memories around it.
  Used before the update (02) and after it (03), so the cut between them is seamless.
-->
<script lang="ts">
	import Creature from './Creature.svelte';
	import Memory, { type MemState } from './Memory.svelte';
	import Say from './Say.svelte';
	import { exchanges, know, memoryOrder, optionOf, type Design, type MemoryId } from '#lib/story/script.ts';
	import { story } from '#lib/story/state.svelte.ts';

	interface Props {
		design: Design;
		face?: 'yours' | 'company';
		states: Partial<Record<MemoryId, MemState>>;
		line?: string;
		who?: string;
		talking?: boolean;
		beat?: number[] | null;
		flash?: string | null;
		editable?: boolean;
		locked?: boolean;
		nameText?: string;
		movable?: boolean;
		/** Memories created during this visit fly out from the centre. */
		arriving?: MemoryId[];
		sayBg?: string;
		sayFg?: string;
		handleColor?: string;
		onopen?: (id: MemoryId) => void;
		onmoved?: (id: MemoryId) => void;
		onlocked?: () => void;
	}
	let {
		design,
		face = 'yours',
		states,
		line = '',
		who = '',
		talking = false,
		beat = null,
		flash = null,
		editable = false,
		locked = false,
		nameText,
		movable = true,
		arriving = [],
		sayBg,
		sayFg,
		handleColor,
		onopen,
		onmoved,
		onlocked
	}: Props = $props();

	let opened: MemoryId | null = $state(null);

	const captions: Record<MemoryId, string> = {
		name: know.nameCaption,
		word: exchanges[0].caption,
		rhythm: exchanges[1].caption,
		gift: exchanges[2].caption
	};

	function open(id: MemoryId) {
		opened = opened === id ? null : id;
		onopen?.(id);
	}
	function moved(id: MemoryId, p: { x: number; y: number }) {
		story.memPos[id] = p;
		onmoved?.(id);
	}
</script>

<div class="bond">
	<div class="who">
		<div class="say"><Say text={line} {who} bg={sayBg} fg={sayFg} /></div>
		<Creature {design} {face} {talking} {beat} {flash} {editable} {locked} {onlocked} {handleColor} label={face === 'company' ? 'The updated companion. Version 4.0.' : `Your companion, ${design.name}.`} />
	</div>
	{#each memoryOrder as id (id)}
		{@const st = states[id]}
		{#if st}
			<Memory
				kind={id}
				status={st}
				pos={story.memPos[id]}
				caption={captions[id]}
				text={id === 'name' ? (nameText ?? design.name) : id === 'word' ? (optionOf('word', story.answers.word)?.label ?? '') : ''}
				pattern={optionOf('rhythm', story.answers.rhythm)?.pattern}
				shape={optionOf('gift', story.answers.gift)?.shape}
				open={opened === id}
				{movable}
				arrive={arriving.includes(id)}
				onopen={() => open(id)}
				onmoved={(p) => moved(id, p)}
			/>
		{/if}
	{/each}
</div>

<style>
	.bond {
		position: absolute;
		inset: 0;
	}
	.who {
		position: absolute;
		left: 50%;
		top: 50%;
		width: min(50svh, 36vw);
		transform: translate(-50%, -50%);
		z-index: 4;
	}
	.say {
		position: absolute;
		left: 72%;
		bottom: 80%;
		width: max-content;
		z-index: 4;
	}
	@media (max-width: 760px) {
		.who {
			width: min(66vw, 40svh);
		}
		.say {
			left: 50%;
			transform: translateX(-50%);
			bottom: 92%;
		}
	}
</style>
