<!--
  03 · UPDATE COMPLETE. An ordinary system message. Then vermilion.
  The companion is replaced, memories are deleted, and every control the visitor used now refuses.
-->
<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { Tween } from 'svelte/motion';
	import { cubicInOut } from 'svelte/easing';
	import Bond from '../Bond.svelte';
	import Headline from '../Headline.svelte';
	import Pad from '../Pad.svelte';
	import { afterUpdate, colors, companyDesign, know, lose, memoryOrder, type AttemptId, type ColorId, type Design, type MemoryId } from '#lib/story/script.ts';
	import { addOnce, story } from '#lib/story/state.svelte.ts';
	import { dur, motion } from '#lib/utils/motion.svelte.ts';
	import type { MemState } from '../Memory.svelte';

	let { onnext }: { onnext: () => void } = $props();

	type Phase = 'cut' | 'dialog' | 'red' | 'attempt' | 'statement';
	let phase = $state<Phase>(story.updated ? 'attempt' : 'cut');

	const mine = story.design;
	const start = story.updated ? companyDesign : mine;
	const shape = new Tween({ w: start.w, h: start.h, round: start.round, energy: start.energy, bold: start.bold }, { duration: 1500, easing: cubicInOut });
	let color = $state<ColorId>(start.color);
	let face = $state<'yours' | 'company'>(story.updated ? 'company' : 'yours');
	let nameText = $state(story.updated ? companyDesign.name : mine.name);
	const shown = $derived<Design>({ ...shape.current, color, name: nameText });

	const finalStates = (): Partial<Record<MemoryId, MemState>> =>
		Object.fromEntries(memoryOrder.map((id) => [id, afterUpdate[id] === 'deleted' ? 'deleted' : afterUpdate[id]])) as Partial<Record<MemoryId, MemState>>;
	let states = $state<Partial<Record<MemoryId, MemState>>>(
		story.updated ? finalStates() : { name: 'kept', word: 'kept', rhythm: 'kept', gift: 'kept' }
	);

	let line = $state(story.updated ? lose.greeting : '');
	let talking = $state(false);
	let flash = $state<string | null>(null);
	let log = $state<{ id: number; text: string }[]>([]);
	let replyIndex = 0;
	let logId = 0;
	let okBtn: HTMLButtonElement | undefined = $state();
	let timers: ReturnType<typeof setTimeout>[] = [];
	let talkTimer: ReturnType<typeof setTimeout>;
	let canSkip = $state(false);

	const later = (fn: () => void, ms: number) => timers.push(setTimeout(fn, dur(ms)));

	function say(text: string) {
		line = text;
		talking = true;
		clearTimeout(talkTimer);
		talkTimer = setTimeout(() => (talking = false), text.length * 28 + 350);
	}

	onMount(() => {
		if (phase === 'cut') {
			// Freeze for a beat, then the message.
			timers.push(setTimeout(async () => {
				phase = 'dialog';
				await tick();
				okBtn?.focus();
			}, 380));
		} else beginAttempts();
		return () => {
			timers.forEach(clearTimeout);
			clearTimeout(talkTimer);
		};
	});

	function acknowledge() {
		phase = 'red';
		story.updated = true;
		const to = companyDesign;
		shape.set({ w: to.w, h: to.h, round: to.round, energy: to.energy, bold: to.bold }, { duration: dur(1500) });
		later(() => {
			color = to.color;
			face = 'company';
		}, 700);
		// Memories: two deleted, two reduced to data.
		let k = 0;
		for (const id of memoryOrder) {
			const fate = afterUpdate[id];
			later(() => {
				if (fate === 'deleted') {
					states[id] = 'deleting';
					later(() => (states[id] = 'deleted'), 900);
				} else states[id] = fate;
			}, 900 + k * 380);
			k++;
		}
		scrambleTo(companyDesign.name, 1000);
		later(() => say(lose.greeting), 2300);
		later(beginAttempts, 2900);
	}

	function scrambleTo(target: string, delay: number) {
		const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#%/0123456789';
		later(() => {
			if (motion.reduced) return void (nameText = target);
			let n = 0;
			const id = setInterval(() => {
				n++;
				const keep = Math.floor((n / 14) * target.length);
				nameText = target
					.split('')
					.map((c, i) => (i < keep ? c : glyphs[Math.floor(Math.random() * glyphs.length)]))
					.join('');
				if (n >= 14) {
					clearInterval(id);
					nameText = target;
				}
			}, 55);
		}, delay);
	}

	function beginAttempts() {
		phase = 'attempt';
		later(() => (canSkip = true), 14000);
	}

	/* ── Every attempt is refused ── */
	function attempt(kind: AttemptId) {
		if (phase !== 'attempt') return;
		addOnce(story.attempts, kind);
		log = [{ id: ++logId, text: lose.denied[kind] }, ...log].slice(0, 4);
		if (kind === 'name') say(lose.unknownName(mine.name));
		else say(lose.replies[replyIndex++ % lose.replies.length]);
		if (story.attempts.length >= 3 && !statementQueued) {
			statementQueued = true;
			later(showStatement, 2600);
		}
	}
	let statementQueued = false;

	function tryColor(id: ColorId) {
		flash = colors.find((c) => c.id === id)!.hex;
		later(() => (flash = null), 160);
		attempt('color');
	}

	let nameField = $state(companyDesign.name);
	let nameTimer: ReturnType<typeof setTimeout> | undefined;
	function tryName(e: Event) {
		nameField = (e.currentTarget as HTMLInputElement).value.toUpperCase();
		clearTimeout(nameTimer);
		nameTimer = setTimeout(() => {
			const erase = setInterval(() => {
				if (nameField === companyDesign.name) return clearInterval(erase);
				nameField = companyDesign.name.startsWith(nameField) ? companyDesign.name.slice(0, nameField.length + 1) : nameField.slice(0, -1);
			}, 45);
			attempt('name');
		}, 450);
	}

	let undo = $state<'idle' | 'running' | 'failed'>('idle');
	let undoPct = $state(0);
	function tryUndo() {
		if (undo === 'running') return;
		undo = 'running';
		undoPct = 0;
		if (motion.reduced) undoPct = 97;
		else {
			const t0 = performance.now();
			const tickUndo = (now: number) => {
				undoPct = Math.min(97, ((now - t0) / 1700) * 97);
				if (undoPct < 97 && undo === 'running') requestAnimationFrame(tickUndo);
			};
			requestAnimationFrame(tickUndo);
		}
		later(() => {
			undo = 'failed';
			attempt('undo');
			later(() => (undo = 'idle'), 1800);
		}, 1900);
	}

	let blinkVoid = $state(false);
	function tryRecover() {
		blinkVoid = true;
		later(() => (blinkVoid = false), 700);
		attempt('recover');
	}
	function opened(id: MemoryId) {
		if (states[id] === 'deleted') tryRecover();
		else if (phase === 'attempt') say(id === 'rhythm' ? 'I HAVE NOTED YOUR MUSIC PREFERENCES!' : 'I’M YOUR COMPANION!');
	}

	/* ── The statement ── */
	let shownLines = $state(0);
	function showStatement() {
		phase = 'statement';
		if (motion.reduced) return void (shownLines = lose.statement.length);
		lose.statement.forEach((_, i) => timers.push(setTimeout(() => (shownLines = i + 1), 250 + i * 950)));
	}
</script>

<section class="scene" class:red={phase !== 'cut' && phase !== 'dialog'} aria-labelledby="lose-h">
	{#if phase === 'cut' || phase === 'dialog'}
		<Headline lines={know.headline} alive={false} class="hl ghost" />
	{:else if phase !== 'statement'}
		<Headline id="lose-h" lines={lose.headline} alive={false} class="hl" />
	{/if}

	{#if phase !== 'statement'}
		<div class="field" class:voids={blinkVoid}>
			<Bond
				design={shown}
				{face}
				{states}
				{line}
				who={face === 'company' ? 'COMPANION 4.0' : mine.name}
				{talking}
				{flash}
				{nameText}
				editable={phase === 'attempt'}
				locked
				movable={phase === 'attempt'}
				handleColor="#141414"
				sayBg={face === 'company' ? '#F4F3ED' : '#233CFF'}
				sayFg={face === 'company' ? '#141414' : '#F4F3ED'}
				onlocked={() => attempt('shape')}
				onopen={opened}
			/>
			<ol class="log" aria-live="assertive">
				{#each log as l (l.id)}<li>{l.text}</li>{/each}
			</ol>
		</div>
	{/if}

	{#if phase === 'cut' || phase === 'dialog'}
		<div class="bottom still"><p class="arrange">{know.arrange}</p></div>
	{:else if phase === 'red'}
		<div class="bottom still"></div>
	{:else if phase === 'attempt'}
		<div class="bottom">
			<label class="name">
				<span class="label">Name</span>
				<input type="text" value={nameField} oninput={tryName} autocomplete="off" spellcheck="false" aria-describedby="name-note" />
				<span id="name-note" class="visually-hidden">Managed by your provider.</span>
			</label>

			<div class="colors" role="group" aria-label="Colour">
				<span class="label">Colour</span>
				<div class="chips">
					{#each colors as c (c.id)}
						<button class="chip" style:--c={c.hex} aria-label={c.label} onclick={() => tryColor(c.id)}></button>
					{/each}
				</div>
			</div>

			<div class="temper">
				<span class="label">Temperament</span>
				<Pad x={companyDesign.energy} y={companyDesign.bold} locked color="#F4F3ED" onlocked={() => attempt('temper')} labels={{ left: 'CALM', right: 'WILD', top: 'BOLD', bottom: 'SHY' }} />
			</div>

			<div class="sys">
				<button class="act" class:failed={undo === 'failed'} onclick={tryUndo} aria-busy={undo === 'running'}>
					<span class="fill" style:width="{undo === 'idle' ? 0 : undoPct}%"></span>
					<span class="t">{undo === 'running' ? `Restoring ${Math.round(undoPct)}%` : undo === 'failed' ? 'Failed' : lose.controls.undo}</span>
				</button>
				<button class="act" onclick={tryRecover}><span class="t">{lose.controls.recover}</span></button>
				{#if canSkip}<button class="skip" onclick={showStatement}>Stop trying</button>{/if}
			</div>
		</div>
	{/if}

	{#if phase === 'dialog'}
		<div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="sys-t" aria-describedby="sys-b">
			<p class="sys-t" id="sys-t">{lose.system.title}</p>
			<p class="sys-b" id="sys-b">{lose.system.body}</p>
			<div class="sys-a"><button bind:this={okBtn} onclick={acknowledge}>{lose.system.ok}</button></div>
		</div>
	{/if}

	{#if phase === 'statement'}
		<div class="statement">
			<h2 class="visually-hidden" id="lose-h">{lose.statement.join(' ')}</h2>
			{#each lose.statement as s, i (i)}
				{#if shownLines > i}
					<Headline lines={[s]} tag="p" class="st {i === lose.statement.length - 1 ? 'last' : ''}" />
				{/if}
			{/each}
			{#if shownLines >= lose.statement.length}
				<div class="next"><button class="go" onclick={onnext}>{lose.next}</button></div>
			{/if}
		</div>
	{/if}
</section>

<style>
	.scene {
		--bar: 12.5rem;
		position: relative;
		height: 100svh;
		min-height: 560px;
		background: var(--white);
		color: var(--black);
		display: grid;
		grid-template-rows: 1fr auto;
		overflow: hidden;
	}
	.scene.red {
		background: var(--red);
	}
	.scene :global(.hl) {
		position: absolute;
		left: var(--gutter);
		top: calc(3.2rem + 1vh);
		--size: min(22vw, 31svh);
		color: var(--black);
	}
	.scene.red :global(.hl) {
		--size: min(17vw, 27svh);
	}
	.scene :global(.hl.ghost .in) {
		animation: none;
	}
	.field {
		position: relative;
		min-height: 0;
		grid-row: 1;
	}
	.voids :global(.mem.deleted .void) {
		background-color: var(--black);
	}

	/* An entirely ordinary system dialog. */
	.dialog {
		position: absolute;
		left: 50%;
		top: 46%;
		transform: translate(-50%, -50%);
		z-index: 20;
		width: min(340px, 86vw);
		background: #ececec;
		color: #1a1a1a;
		border: 1px solid #9a9a9a;
		box-shadow: 0 10px 30px rgb(0 0 0 / 0.25);
		font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;
		font-size: 13px;
		line-height: 1.4;
		padding: 16px 18px 14px;
		animation: pop 0.12s ease-out;
	}
	.sys-t {
		font-weight: 700;
		margin: 0 0 4px;
	}
	.sys-b {
		margin: 0 0 14px;
		color: #3a3a3a;
	}
	.sys-a {
		display: flex;
		justify-content: flex-end;
	}
	.sys-a button {
		font-family: inherit;
		font-size: 13px;
		min-width: 72px;
		padding: 4px 14px;
		border-radius: 5px;
		border: 1px solid #2a62d8;
		background: #3b74e6;
		color: white;
	}
	.sys-a button:focus-visible {
		outline: 3px solid #9cbcf5;
		outline-offset: 1px;
	}
	@keyframes pop {
		from {
			transform: translate(-50%, -50%) scale(0.96);
			opacity: 0;
		}
	}

	.log {
		position: absolute;
		left: var(--gutter);
		bottom: 0.9rem;
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: 3px;
		z-index: 5;
		max-width: min(30rem, 60vw);
	}
	.log li {
		background: var(--black);
		color: var(--white);
		font-size: 0.72rem;
		font-weight: 700;
		letter-spacing: 0.05em;
		padding: 0.35rem 0.55rem;
		width: max-content;
		max-width: 100%;
		animation: in 0.18s steps(3);
	}
	.log li:not(:first-child) {
		opacity: 0.55;
	}
	@keyframes in {
		from {
			transform: translateX(-12px);
			opacity: 0;
		}
	}

	.bottom {
		grid-row: 2;
		display: grid;
		grid-template-columns: minmax(0, 1.2fr) auto auto minmax(0, 1fr);
		align-items: end;
		gap: clamp(1rem, 2.5vw, 2.5rem);
		padding: 0.9rem var(--gutter) var(--gutter);
		border-top: 2px solid var(--black);
		height: var(--bar);
		z-index: 4;
		animation: rise 0.5s var(--out);
	}
	@keyframes rise {
		from {
			transform: translateY(100%);
		}
	}
	.bottom.still {
		animation: none;
		display: flex;
		align-items: end;
	}
	.arrange {
		margin: 0;
		font-size: clamp(1.4rem, 3vw, 2.6rem);
		font-weight: 900;
		font-stretch: 75%;
		line-height: 1;
		text-transform: uppercase;
	}
	.name {
		display: grid;
		gap: 0.2rem;
		min-width: 0;
	}
	.name input {
		width: 100%;
		background: transparent;
		border: 0;
		padding: 0;
		font-size: clamp(2.2rem, 6vw, 5.6rem);
		font-weight: 900;
		font-stretch: 70%;
		line-height: 0.9;
		text-transform: uppercase;
		color: var(--white);
		caret-color: var(--black);
	}
	.name input:focus {
		outline: none;
	}
	.colors,
	.temper {
		display: grid;
		gap: 0.4rem;
	}
	.temper {
		--pad: 78px;
	}
	.chips {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 0.4rem;
	}
	.chip {
		width: clamp(34px, 3.4vw, 46px);
		aspect-ratio: 1;
		border: 2px solid var(--black);
		padding: 0;
		background: var(--c);
	}
	.chip:active {
		transform: translate(2px, 2px);
	}
	.sys {
		justify-self: end;
		display: grid;
		gap: 0.4rem;
		justify-items: stretch;
		min-width: min(15rem, 100%);
	}
	.act {
		position: relative;
		border: 2px solid var(--black);
		border-radius: 0;
		background: transparent;
		padding: 0.7rem 0.9rem;
		font-weight: 800;
		font-size: 0.85rem;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		text-align: left;
		overflow: hidden;
	}
	.act:hover {
		background: var(--black);
		color: var(--red);
	}
	.act .fill {
		position: absolute;
		inset: 0 auto 0 0;
		background: var(--black);
	}
	.act .t {
		position: relative;
		mix-blend-mode: difference;
		color: var(--white);
	}
	.act:not(:hover) .t {
		mix-blend-mode: normal;
		color: inherit;
	}
	.act[aria-busy='true'] .t {
		color: var(--white);
		mix-blend-mode: difference;
	}
	.act.failed {
		animation: shake 0.4s steps(4);
	}
	.skip {
		border: 0;
		background: none;
		padding: 0.2rem 0;
		text-align: right;
		font-size: 0.72rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		text-decoration: underline;
		text-decoration-thickness: 2px;
		text-underline-offset: 0.2em;
	}
	@keyframes shake {
		25% {
			transform: translateX(-6px);
		}
		75% {
			transform: translateX(6px);
		}
	}

	.statement {
		grid-row: 1 / -1;
		display: grid;
		align-content: center;
		gap: 0;
		padding: 4rem var(--gutter) var(--gutter);
	}
	.statement :global(.st) {
		--size: min(11.4vw, 20svh);
		color: var(--black);
	}
	.statement :global(.st.last) {
		color: var(--white);
		margin-top: 0.12em;
	}
	.next {
		margin-top: clamp(1.5rem, 4vh, 3rem);
	}

	@media (max-width: 760px) {
		.scene {
			height: auto;
			min-height: 100svh;
			grid-template-rows: minmax(58svh, 1fr) auto;
		}
		.scene :global(.hl) {
			--size: 19vw;
		}
		.scene.red :global(.hl) {
			--size: 16.5vw;
		}
		.bottom {
			height: auto;
			grid-template-columns: 1fr 1fr;
		}
		.name,
		.sys {
			grid-column: 1 / -1;
		}
		.sys {
			justify-self: stretch;
		}
		.log {
			max-width: calc(100vw - 2 * var(--gutter));
		}
		.statement :global(.st) {
			--size: 10.2vw;
		}
	}
</style>
