import { scriptAsMarkdown, protections } from '#lib/story/script.ts';
import { methodologyMarkdown } from './tracker.ts';

export interface Resource {
	id: string;
	group: string;
	title: string;
	description: string;
	filename: string;
	mime: string;
	content: () => string;
	preview?: boolean;
}

const DISCLOSURE =
	'Love, Inc. is fictional. “THIS IS NOT YOURS.” is an interactive artwork and public-interest advocacy project. It illustrates possible risks and does not document the practices of any specific company.';

/* ---------- Posters: four compositions from the piece ---------- */

const posterLines = [
	{ id: 'yours', lines: ['THIS IS', 'YOURS.'], bg: '#233CFF', fg: '#F4F3ED', accent: '#FF532D' },
	{ id: 'update', lines: ['UPDATE', 'COMPLETE.'], bg: '#FF532D', fg: '#141414', accent: '#F4F3ED' },
	{ id: 'own', lines: ['YOU DON’T', 'OWN IT.'], bg: '#141414', fg: '#F4F3ED', accent: '#E8FF00' },
	{ id: 'question', lines: ['WHO SHOULD', 'OWN AN', 'ARTIFICIAL', 'RELATIONSHIP?'], bg: '#E8FF00', fg: '#141414', accent: '#233CFF' }
];

const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/’/g, '&#8217;');

export function posterSvg(id: string): string {
	const p = posterLines.find((x) => x.id === id) ?? posterLines[0];
	const longest = Math.max(...p.lines.map((l) => l.length));
	const size = Math.min(190, Math.floor(980 / (longest * 0.6)));
	const font = "'Archivo', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif";
	const text = p.lines
		.map((l, i) => `<text x="40" y="${120 + size * 0.86 * (i + 1)}" font-family="${font}" font-weight="900" font-size="${size}" letter-spacing="-${size * 0.03}" fill="${p.fg}">${esc(l)}</text>`)
		.join('\n  ');
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1414" width="1000" height="1414">
  <rect width="1000" height="1414" fill="${p.bg}"/>
  <text x="40" y="70" font-family="${font}" font-weight="900" font-size="22" letter-spacing="2" fill="${p.fg}">LOVE, INC.</text>
  <text x="960" y="70" text-anchor="end" font-family="${font}" font-weight="700" font-size="22" letter-spacing="2" fill="${p.fg}">THIS IS NOT YOURS.</text>
  ${text}
  <rect x="640" y="1000" width="240" height="190" rx="${p.id === 'update' ? 95 : 0}" fill="${p.accent}"/>
  <rect x="698" y="1060" width="26" height="26" fill="#141414"/>
  <rect x="794" y="1060" width="26" height="26" fill="#141414"/>
  <rect x="40" y="1330" width="920" height="3" fill="${p.fg}"/>
  <text x="40" y="1370" font-family="${font}" font-size="14" fill="${p.fg}">${esc(DISCLOSURE.replace(/“|”/g, '"'))}</text>
</svg>`;
}

/* ---------- Exhibition guide ---------- */

const exhibition = () => `# THIS IS NOT YOURS. — exhibition guide

${DISCLOSURE}

## What it is
A two-to-three-minute interactive artwork in five full-screen compositions. Each advances only when the visitor acts.

1. **THIS IS YOURS.** (ultramarine) The visitor shapes a geometric character with selection handles, drags a colour onto it, sets its temperament on a two-axis pad and gives it a name. It reacts immediately.
2. **IT KNOWS YOU.** (off-white) Three short exchanges: teach it a word, pick a rhythm, give it a shape. Each leaves a memory object that can be moved and opened.
3. **UPDATE COMPLETE.** (vermilion) An ordinary system dialog interrupts. The character is replaced, two memories are deleted, two are reduced to data. Every control the visitor used now gives a little and springs back. Then: YOU MADE IT. YOU NAMED IT. YOU REMEMBER IT. YOU DON'T OWN IT.
4. **WHO OWNS WHAT?** (black and off-white) YOU | THE COMPANY. The visitor tries to drag the companion, its personality, its memories and its future to their side. They hit the line and snap back, each with the clause that holds them.
5. **IT DOESN'T HAVE TO BE THIS WAY.** (acid yellow) Four rules can be switched on. Each hands objects back across the line.

It ends with the question WHO SHOULD OWN AN ARTIFICIAL RELATIONSHIP?, a short account of the campaign, a downloadable personal charter and the resources.

## Running it
1. \`pnpm install && pnpm build\` produces a fully static \`build/\` folder.
2. Serve it locally (\`pnpm preview\` or any static server). No internet, accounts, payment or AI service is needed.
3. Open it full-screen in kiosk mode. A touchscreen works best; mouse and keyboard work too.
4. Between visitors, open the site with \`?reset\` (or use "Begin again" at the end) to clear local choices.

## Wall label (suggested)
*THIS IS NOT YOURS.* asks you to make something, name it and share a few moments with it, then shows you who controls it. Love, Inc. is a fictional company. The question is real: when a relationship lives on a company's servers, who decides what it remembers, who it becomes, and whether you can take it with you?

## Safeguards
- The only typed input is the character's name. It stays in this browser and is never sent anywhere. Visitors are not asked for personal information.
- The companion is a fixed script, not an AI, and is never presented as sentient.
- Every memory is something the visitor did inside the piece. Nothing is invented about them.
- The fictional-simulation notice is visible throughout. Keep it visible.
- The piece is about the power of companies, not about the people who use companions. Facilitate accordingly.

## Accessibility
- Fully keyboard operable: handles, pad, memories and board objects all respond to arrow keys; buttons and switches to Enter and Space.
- Respects reduced-motion settings: the character holds still, type stops reacting, transitions become cuts.
- Works on phones and tablets in portrait; the ownership board turns to a top/bottom split.
`;

/* ---------- Discussion prompts ---------- */

const prompts = () => `# THIS IS NOT YOURS. — discussion prompts

${DISCLOSURE}

## Opening
1. When did the character start to feel like yours? Was it the shape, the colour, the name?
2. What did you try first when the update arrived? What did you expect to happen?

## Memory
3. If a relationship with an AI produces memories, who should own them?
4. What is the difference between a memory and a record of one ("Preference recorded: rhythm")?

## Change
5. Is a companion whose personality has been changed by a company still the same companion?
6. What notice should people get before something they rely on changes? Should they be able to say no?

## Control
7. Which items on the company's side surprised you? Which seemed reasonable?
8. "You made it. You named it. You remember it. You don't own it." Is that fair? Who should?

## Protections
${protections.map((p, i) => `${9 + i}. ${p.title}. What would it take to make this real, and who would enforce it?`).join('\n')}

## Facilitation notes
- Don't ask participants to disclose personal experiences of loneliness, grief or companion use. Invite general reflection.
- Treat companion users with respect. The questions are about design and power.
`;

const charterMd = () =>
	[
		'# A proposed charter for artificial relationships',
		'',
		DISCLOSURE,
		'',
		...protections.flatMap((p, i) => [`## Article ${i + 1}. ${p.title}`, '', p.text, '']),
		'This charter is a proposal for public discussion, not legal advice.'
	].join('\n');

export const resources: Resource[] = [
	{ id: 'script', group: 'The piece', title: 'Complete script', description: 'Every word of the experience, with all branches.', filename: 'this-is-not-yours-script.md', mime: 'text/markdown', content: scriptAsMarkdown, preview: true },
	...posterLines.map((p) => ({
		id: `poster-${p.id}`,
		group: 'The piece',
		title: `Poster: ${p.lines.join(' ')}`,
		description: 'A-series vector poster (SVG). Scales to A1.',
		filename: `poster-${p.id}.svg`,
		mime: 'image/svg+xml',
		content: () => posterSvg(p.id)
	})),
	{ id: 'exhibition', group: 'Exhibiting it', title: 'Exhibition guide', description: 'Setup, scene summary, wall label, safeguards and accessibility.', filename: 'exhibition-guide.md', mime: 'text/markdown', content: exhibition, preview: true },
	{ id: 'prompts', group: 'Exhibiting it', title: 'Discussion prompts', description: 'Prompts for workshops, seminars and gallery talks.', filename: 'discussion-prompts.md', mime: 'text/markdown', content: prompts, preview: true },
	{ id: 'charter', group: 'Advocacy', title: 'Proposed charter', description: 'The four protections, as articles.', filename: 'charter-for-artificial-relationships.md', mime: 'text/markdown', content: charterMd, preview: true },
	{ id: 'methodology', group: 'Advocacy', title: 'Assessment methodology', description: 'Six categories and scoring criteria for evaluating companion products.', filename: 'companion-accountability-methodology.md', mime: 'text/markdown', content: methodologyMarkdown }
];

export const posterIds = posterLines.map((p) => p.id);
