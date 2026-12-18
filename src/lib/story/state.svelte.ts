/**
 * The visitor's path through the piece, kept in localStorage only.
 * It holds the character they made, the choices they made inside the fiction
 * and the name they typed. Nothing is sent anywhere.
 */
import { browser } from '$app/env';
import { defaultDesign, memoryHome, type AttemptId, type Design, type ExchangeId, type MemoryId, type ObjectId, type ProtectionId } from './script.ts';

const KEY = 'this-is-not-yours:v1';

export const STAGES = ['make', 'know', 'lose', 'own', 'rules', 'end'] as const;
export type Stage = (typeof STAGES)[number];

export interface Story {
	stage: number;
	design: Design;
	answers: Record<ExchangeId, string | null>;
	memPos: Record<MemoryId, { x: number; y: number }>;
	updated: boolean;
	attempts: AttemptId[];
	tried: ObjectId[];
	protections: ProtectionId[];
}

const fresh = (): Story => ({
	stage: 0,
	design: defaultDesign(),
	answers: { word: null, rhythm: null, gift: null },
	memPos: structuredClone(memoryHome),
	updated: false,
	attempts: [],
	tried: [],
	protections: []
});

export const story = $state<Story>(fresh());

/** True once saved state has been read: render the piece only after this. */
export const boot = $state({ ready: false });

let hydrated = false;

export function hydrate() {
	if (!browser || hydrated) return;
	hydrated = true;
	try {
		const raw = localStorage.getItem(KEY);
		if (raw) {
			const saved = JSON.parse(raw) as Partial<Story>;
			const f = fresh();
			Object.assign(story, f, saved, {
				design: { ...f.design, ...saved.design },
				answers: { ...f.answers, ...saved.answers },
				memPos: { ...f.memPos, ...saved.memPos }
			});
		}
	} catch {
		/* unavailable or corrupt storage: start fresh */
	}
	boot.ready = true;
}

export function persist() {
	if (!browser || !hydrated) return;
	try {
		localStorage.setItem(KEY, JSON.stringify(story));
	} catch {
		/* private mode / quota: the piece still works in memory */
	}
}

export function resetStory() {
	Object.assign(story, fresh());
	if (!browser) return;
	try {
		localStorage.removeItem(KEY);
		// Earlier versions of the piece.
		localStorage.removeItem('someone-who-understands-you:v3');
		localStorage.removeItem('someone-who-understands-you:v2');
		localStorage.removeItem('love-inc:demo-state:v1');
	} catch {
		/* ignore */
	}
}

export const addOnce = <T>(list: T[], item: T) => {
	if (!list.includes(item)) list.push(item);
};
