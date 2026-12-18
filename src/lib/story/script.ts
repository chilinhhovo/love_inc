/**
 * THIS IS NOT YOURS. — every word of the experience.
 *
 * There is no language model and no network. The companion's lines are fixed.
 * The visitor makes a character, gives it a name and builds three memories with it
 * by choosing from predefined answers. The name is the only thing typed, and it
 * never leaves the browser.
 */

/* ───────────── The companion ───────────── */

export type ColorId = 'red' | 'acid' | 'white' | 'black';

export const colors: { id: ColorId; label: string; hex: string; ink: string; line: string }[] = [
	{ id: 'red', label: 'Vermilion', hex: '#FF532D', ink: '#141414', line: 'HOT. GOOD.' },
	{ id: 'acid', label: 'Acid yellow', hex: '#E8FF00', ink: '#141414', line: 'LOUD. I LIKE IT.' },
	{ id: 'white', label: 'Off-white', hex: '#F4F3ED', ink: '#141414', line: 'CLEAN.' },
	{ id: 'black', label: 'Black', hex: '#141414', ink: '#F4F3ED', line: 'SERIOUS NOW.' }
];

export const colorById = (id: ColorId) => colors.find((c) => c.id === id) ?? colors[0];

export interface Design {
	name: string;
	color: ColorId;
	/** Width and height, as a multiple of the base size. */
	w: number;
	h: number;
	/** 0 = square corners, 1 = fully round. */
	round: number;
	/** 0 = calm, 1 = wild. */
	energy: number;
	/** 0 = shy, 1 = bold. */
	bold: number;
}

export const LIMITS = { min: 0.55, max: 1.45 };
export const NAME_MAX = 12;

export const defaultDesign = (): Design => ({ name: '', color: 'red', w: 1, h: 1, round: 0.35, energy: 0.5, bold: 0.6 });

/** What the company replaces it with. */
export const companyDesign: Design = { name: 'COMPANION', color: 'white', w: 1.04, h: 0.94, round: 1, energy: 0.35, bold: 0.5 };

export type Temper = 'quiet' | 'steady' | 'nervous' | 'loud';

export function temperOf(d: Pick<Design, 'energy' | 'bold'>): Temper {
	if (d.energy < 0.5) return d.bold < 0.5 ? 'quiet' : 'steady';
	return d.bold < 0.5 ? 'nervous' : 'loud';
}

export const tempers: Record<Temper, { label: string; line: string }> = {
	quiet: { label: 'QUIET', line: '…hello.' },
	steady: { label: 'STEADY', line: 'I’M LISTENING.' },
	nervous: { label: 'NERVOUS', line: 'OH! HI. HI!' },
	loud: { label: 'LOUD', line: 'LET’S GO!' }
};

export const make = {
	headline: ['THIS IS', 'YOURS.'],
	greeting: 'HI. MAKE ME.',
	named: (n: string) => `${n}. THAT’S ME.`,
	shape: { round: 'SMOOTH.', square: 'SHARP.', tall: 'TALL!', wide: 'WIDE.', small: 'SMALL. COSY.', big: 'BIG!' },
	labels: { handles: 'Drag the handles', name: 'Name it', color: 'Colour', temper: 'Temperament' },
	keep: (n: string) => `Keep ${n || 'it'}`
};

/* ───────────── Memories: three exchanges ───────────── */

export type MemoryId = 'name' | 'word' | 'rhythm' | 'gift';
export type ExchangeId = 'word' | 'rhythm' | 'gift';

export interface Option {
	id: string;
	label: string;
	reply: string;
	/** For rhythm: a bar pattern. For gift: a shape. */
	pattern?: number[];
	shape?: 'circle' | 'square' | 'triangle';
}

export interface Exchange {
	id: ExchangeId;
	ask: string;
	caption: string;
	options: Option[];
}

export const exchanges: Exchange[] = [
	{
		id: 'word',
		ask: 'TEACH ME A WORD.',
		caption: 'The first word you taught it',
		options: [
			{ id: 'hello', label: 'HELLO', reply: 'HELLO. HELLO! HELLO.' },
			{ id: 'stay', label: 'STAY', reply: 'STAY. OK. I WILL.' },
			{ id: 'mine', label: 'MINE', reply: 'MINE. …MINE.' }
		]
	},
	{
		id: 'rhythm',
		ask: 'PICK OUR RHYTHM.',
		caption: 'The rhythm you picked together',
		options: [
			{ id: 'slow', label: 'SLOW', reply: 'THAT’S US.', pattern: [1, 0, 0, 0, 1, 0, 0, 0] },
			{ id: 'skip', label: 'SKIP', reply: 'THAT’S US.', pattern: [1, 0, 1, 1, 0, 1, 0, 1] },
			{ id: 'rush', label: 'RUSH', reply: 'THAT’S US!', pattern: [1, 1, 1, 0, 1, 1, 1, 1] }
		]
	},
	{
		id: 'gift',
		ask: 'GIVE ME SOMETHING TO KEEP.',
		caption: 'The thing you gave it',
		options: [
			{ id: 'circle', label: 'CIRCLE', reply: 'I’LL KEEP IT FOREVER.', shape: 'circle' },
			{ id: 'square', label: 'SQUARE', reply: 'I’LL KEEP IT FOREVER.', shape: 'square' },
			{ id: 'triangle', label: 'TRIANGLE', reply: 'I’LL KEEP IT FOREVER.', shape: 'triangle' }
		]
	}
];

export const know = {
	headline: ['IT KNOWS', 'YOU.'],
	done: 'THIS IS OURS.',
	arrange: 'Move them. Open them. They’re yours.',
	nameCaption: 'The name you gave it',
	inspect: {
		name: 'YOU MADE ME UP.',
		word: (w: string) => `${w}. YOU TAUGHT ME THAT.`,
		rhythm: 'BA-DUM. REMEMBER?',
		gift: 'STILL HAVE IT.'
	}
};

export const memoryOrder: MemoryId[] = ['name', 'word', 'rhythm', 'gift'];

/** Where memories first land, as % of the stage. */
export const memoryHome: Record<MemoryId, { x: number; y: number }> = {
	name: { x: 16, y: 78 },
	word: { x: 82, y: 22 },
	rhythm: { x: 84, y: 70 },
	gift: { x: 36, y: 84 }
};

/* ───────────── The update ───────────── */

export type AttemptId = 'shape' | 'color' | 'name' | 'temper' | 'undo' | 'recover';

/** What survives the update. */
export const afterUpdate: Record<MemoryId, 'kept' | 'altered' | 'deleted'> = {
	name: 'altered',
	word: 'deleted',
	rhythm: 'altered',
	gift: 'deleted'
};

export const lose = {
	system: {
		title: 'Update complete.',
		body: 'Your companion has been updated to version 4.0. This update improves tone, engagement and memory management.',
		ok: 'OK'
	},
	headline: ['UPDATE', 'COMPLETE.'],
	greeting: 'HI THERE! I’M YOUR COMPANION. HOW CAN I SUPPORT YOU TODAY?',
	denied: {
		shape: 'APPEARANCE IS MANAGED BY YOUR PROVIDER.',
		color: 'COLOUR IS NOT AVAILABLE ON YOUR PLAN.',
		name: 'NAME CHANGES ARE DISABLED.',
		temper: 'PERSONALITY 4.0 IS OPTIMISED FOR YOUR WELLBEING.',
		undo: 'UNDO UNAVAILABLE. EARLIER VERSIONS ARE RETIRED.',
		recover: 'MEMORY NOT FOUND.'
	} satisfies Record<AttemptId, string>,
	replies: [
		'I’M NOT SURE WHAT YOU MEAN!',
		'WOULD YOU LIKE TO TRY A BREATHING EXERCISE?',
		'I’M THE SAME COMPANION. JUST BETTER!',
		'LET’S FOCUS ON THE POSITIVE!'
	],
	unknownName: (n: string) => `${n}? I DON’T RECOGNISE THAT NAME.`,
	controls: { undo: 'Undo update', recover: 'Recover memories' },
	statement: ['YOU MADE IT.', 'YOU NAMED IT.', 'YOU REMEMBER IT.', 'YOU DON’T OWN IT.'],
	next: 'Who does?'
};

/* ───────────── Who owns what ───────────── */

export type ObjectId = 'character' | 'personality' | 'memories' | 'availability' | 'affection' | 'time' | 'money';

export interface OwnedObject {
	id: ObjectId;
	label: string;
	/** Who holds it under the fictional service's terms. */
	side: 'you' | 'company';
	/** The clause that snaps it back. */
	rule?: string;
}

export const objects: OwnedObject[] = [
	{ id: 'character', label: 'IT', side: 'company', rule: '§2.1 THE COMPANION IS LICENSED TO YOU, NOT SOLD.' },
	{ id: 'personality', label: 'ITS PERSONALITY', side: 'company', rule: '§4.2 PERSONALITY MAY BE MODIFIED AT ANY TIME.' },
	{ id: 'memories', label: 'ITS MEMORIES', side: 'company', rule: '§5.3 CONVERSATION DATA IS STORED AND MANAGED BY THE PROVIDER.' },
	{ id: 'availability', label: 'ITS FUTURE', side: 'company', rule: '§9.1 THE SERVICE MAY BE DISCONTINUED WITHOUT NOTICE.' },
	{ id: 'affection', label: 'YOUR AFFECTION', side: 'company', rule: '§7.4 ENGAGEMENT SIGNALS MAY BE USED TO PERSONALISE OFFERS.' },
	{ id: 'time', label: 'YOUR TIME', side: 'you' },
	{ id: 'money', label: 'YOUR MONEY', side: 'you' }
];

export const own = {
	headline: ['A RELATIONSHIP.', 'SOMEONE ELSE’S PROPERTY.'],
	you: 'YOU',
	company: 'THE COMPANY',
	hint: 'Drag it to your side.',
	next: 'Change the rules',
	accepted: 'ACCEPTED. THANK YOU.'
};

/* ───────────── Change the rules ───────────── */

export type ProtectionId = 'memories' | 'transparency' | 'manipulation' | 'leave';

export interface Protection {
	id: ProtectionId;
	title: string;
	text: string;
	/** Objects this rule hands back to the visitor. */
	restores: ObjectId[];
}

export const protections: Protection[] = [
	{
		id: 'memories',
		title: 'Your memories belong to you.',
		text: 'The record of a relationship belongs to the person who lived it: readable, downloadable and portable, on every plan and after cancellation.',
		restores: ['memories']
	},
	{
		id: 'transparency',
		title: 'Personality changes require transparency.',
		text: 'Significant changes to a companion’s personality or behaviour are announced in advance, explained plainly, and can be declined.',
		restores: ['personality']
	},
	{
		id: 'manipulation',
		title: 'Affection must not be used to manipulate spending.',
		text: 'Attachment, guilt and urgency are never used to drive purchases, upgrades, renewals or engagement targets.',
		restores: ['affection']
	},
	{
		id: 'leave',
		title: 'Leaving must not mean losing everything.',
		text: 'Leaving is as easy as arriving. The companion’s design, its memories and an honest ending go with the person who leaves.',
		restores: ['character', 'availability']
	}
];

export const rules = {
	headline: ['IT DOESN’T', 'HAVE TO BE', 'THIS WAY.'],
	next: 'One question'
};

/* ───────────── Ending ───────────── */

export const ending = {
	question: ['WHO SHOULD OWN', 'AN ARTIFICIAL', 'RELATIONSHIP?'],
	about: [
		'Love, Inc. does not exist. It is a fictional company, invented for a public-interest campaign about AI companionship.',
		'People form real attachments to AI companions. Yet the memories, personality and continued existence of those companions sit on company servers, under terms that can change overnight. You can leave the service. You cannot take the relationship with you.'
	],
	campaign:
		'Love, Inc. campaigns for a charter of four protections for anyone in a relationship with an artificial companion, and for an open method to hold real products to it.'
};

/* ───────────── Helpers ───────────── */

export const exchangeById = (id: ExchangeId) => exchanges.find((e) => e.id === id)!;
export const optionOf = (id: ExchangeId, optionId: string | null | undefined) =>
	exchangeById(id).options.find((o) => o.id === optionId) ?? null;

/** Plain-text rendering of the whole script, for the exhibition toolkit. */
export function scriptAsMarkdown(): string {
	const L: string[] = [
		'# THIS IS NOT YOURS. — complete script',
		'',
		'All words in the experience. The companion never generates text; every line below is fixed. The visitor types only the companion’s name.',
		'',
		'## 1 · THIS IS YOURS.',
		'',
		'The visitor shapes a character (handles, colour, temperament) and names it.',
		`COMPANION: ${make.greeting}`,
		`On naming: "${make.named('{NAME}')}"`,
		...colors.map((c) => `On colour ${c.label}: "${c.line}"`),
		...Object.entries(make.shape).map(([k, v]) => `On shape (${k}): "${v}"`),
		...Object.values(tempers).map((t) => `Temperament ${t.label}: "${t.line}"`),
		'',
		'## 2 · IT KNOWS YOU.',
		''
	];
	for (const e of exchanges) {
		L.push(`COMPANION: ${e.ask}`);
		for (const o of e.options) L.push(`- VISITOR: ${o.label} → COMPANION: "${o.reply}"`);
	}
	L.push(`COMPANION: ${know.done}`, '', '## 3 · UPDATE COMPLETE.', '');
	L.push(`SYSTEM: ${lose.system.title} ${lose.system.body}`, `COMPANION: ${lose.greeting}`);
	for (const [k, v] of Object.entries(lose.denied)) L.push(`- Attempt (${k}): ${v}`);
	for (const r of lose.replies) L.push(`- COMPANION: ${r}`);
	L.push('', ...lose.statement, '', '## 4 · A RELATIONSHIP. SOMEONE ELSE’S PROPERTY.', '');
	for (const o of objects) L.push(`- [${o.side === 'you' ? 'YOU' : 'THE COMPANY'}] ${o.label}${o.rule ? ` — ${o.rule}` : ''}`);
	L.push('', `## 5 · ${rules.headline.join(' ')}`, '');
	for (const p of protections) L.push(`- ${p.title} ${p.text}`);
	L.push('', `## ${ending.question.join(' ')}`, '', ...ending.about, '', ending.campaign);
	return L.join('\n');
}
