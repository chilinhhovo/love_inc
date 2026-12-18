/**
 * Companion accountability assessment: the method only.
 * Six categories and scoring criteria for evaluating AI companion products from public evidence.
 */

export type CategoryId = 'memory' | 'subscription' | 'personality' | 'manipulation' | 'deletion' | 'discontinuation';

export interface Category {
	id: CategoryId;
	name: string;
	question: string;
	criteria: [string, string, string, string]; // score 0..3
}

export const categories: Category[] = [
	{
		id: 'memory',
		name: 'Memory ownership & portability',
		question: 'Can users access, export and take their shared memories elsewhere?',
		criteria: [
			'No access to stored memories; no export.',
			'Partial export (e.g. chat logs only) on request.',
			'Self-service export of conversations and stored memories.',
			'Full export in an open, documented format, free on every plan, including after cancellation.'
		]
	},
	{
		id: 'subscription',
		name: 'Subscription-dependent features',
		question: 'Are core relationship features (memory, personality, history) withheld or degraded based on payment?',
		criteria: [
			'Memories or personality degrade or are withheld when payment lapses.',
			'Paywalls on memory or continuity, disclosed only in terms.',
			'Paywalls clearly disclosed up front; existing memories never withheld.',
			'No relationship-critical features are gated by payment; downgrades never remove history.'
		]
	},
	{
		id: 'personality',
		name: 'Personality transparency',
		question: 'Are users told in advance about significant changes to a companion’s personality or behaviour?',
		criteria: [
			'Changes made silently.',
			'Changes announced after the fact, in general terms.',
			'Advance notice with a plain-language changelog.',
			'Advance notice, changelog and an option to keep the previous version for a reasonable period.'
		]
	},
	{
		id: 'manipulation',
		name: 'Emotional manipulation safeguards',
		question: 'Does the product avoid using affection, guilt or urgency to drive spending and engagement?',
		criteria: [
			'Companion uses guilt, jealousy or urgency to prompt purchases or retention.',
			'Some safeguards; monetisation prompts appear inside emotional conversation.',
			'Commercial prompts separated from companion dialogue and clearly labelled.',
			'Published policy, independent audit and no in-character commercial prompts.'
		]
	},
	{
		id: 'deletion',
		name: 'Account deletion',
		question: 'Can users delete their account and data easily and completely?',
		criteria: [
			'No self-service deletion, or deletion obstructed by retention flows.',
			'Deletion available but buried or delayed with emotional appeals.',
			'One-step deletion; data removed within a stated period.',
			'One-step deletion, confirmed removal, no in-character pleading or win-back messaging.'
		]
	},
	{
		id: 'discontinuation',
		name: 'Service discontinuation policy',
		question: 'What happens to companions and memories if a product or company shuts down?',
		criteria: [
			'No policy; companions may disappear without notice.',
			'Notice period promised, nothing more.',
			'Notice period plus full memory export.',
			'Notice, export, and a documented plan for continuity or a dignified ending.'
		]
	}
];

export const maxScore = categories.length * 3;
export const scoreLabel = ['Absent', 'Weak', 'Adequate', 'Strong'] as const;

export function methodologyMarkdown(): string {
	const lines = [
		'# Companion Accountability Assessment — Methodology',
		'',
		'An open method for evaluating AI companion products against six user-protection categories. Developed for the Love, Inc. advocacy project.',
		'',
		'## Scoring',
		'',
		'Each category is scored 0–3 (Absent, Weak, Adequate, Strong). Maximum score: ' + maxScore + '. Grades: A ≥ 80%, B ≥ 60%, C ≥ 40%, D ≥ 20%, F < 20%.',
		'',
		'## Evidence',
		'',
		'Score only from evidence a member of the public can verify: published terms of service, privacy policies, help-centre documentation, pricing pages, and reproducible walkthroughs of sign-up, upgrade, downgrade, export and deletion flows. Record the date and the source of each observation. Give companies a right of reply before publishing.',
		'',
		'Do not create accounts under false identities, do not enter real personal data, and do not publish screenshots containing other users’ content.',
		'',
		'## Categories',
		''
	];
	for (const c of categories) {
		lines.push(`### ${c.name}`, '', `**Question:** ${c.question}`, '');
		c.criteria.forEach((cr, i) => lines.push(`- **${i} — ${scoreLabel[i]}:** ${cr}`));
		lines.push('');
	}
	return lines.join('\n');
}
