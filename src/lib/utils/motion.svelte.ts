import { browser } from '$app/env';

/** Live prefers-reduced-motion flag. */
export const motion = $state({ reduced: false });

if (browser) {
	const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
	motion.reduced = mq.matches;
	mq.addEventListener('change', (e) => (motion.reduced = e.matches));
}

/** A transition duration that collapses to zero under reduced motion. */
export const dur = (ms: number) => (motion.reduced ? 0 : ms);

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
