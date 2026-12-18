<script lang="ts">
	const groups: { title: string; items: { cite: string; note: string; href?: string }[] }[] = [
		{
			title: 'Intimacy, attachment and machines',
			items: [
				{ cite: 'Joseph Weizenbaum, Computer Power and Human Reason (1976)', note: 'The creator of ELIZA on how readily people confide in simple programs, and why that worried him.' },
				{ cite: 'Sherry Turkle, Alone Together (2011)', note: 'On relational technologies and what we come to expect of them, and of each other.' },
				{ cite: 'Sherry Turkle, Reclaiming Conversation (2015)', note: 'On empathy, attention and the conversations machines cannot hold.' }
			]
		},
		{
			title: 'Power, data and design',
			items: [
				{ cite: 'Shoshana Zuboff, The Age of Surveillance Capitalism (2019)', note: 'On business models built on behavioural data and prediction.' },
				{ cite: 'Kate Crawford, Atlas of AI (2021)', note: 'On the material, labour and political structures behind AI systems.' },
				{ cite: 'Harry Brignull, Deceptive Patterns (2023)', note: 'On interface designs that steer people against their own interests.' },
				{ cite: 'US Federal Trade Commission, “Bringing Dark Patterns to Light”, staff report (2022)', note: 'A regulator’s survey of manipulative design practices, including obstructed cancellation.' }
			]
		},
		{
			title: 'Regulation',
			items: [
				{ cite: 'Regulation (EU) 2024/1689, the Artificial Intelligence Act', note: 'The EU’s framework for AI systems, including transparency obligations when people interact with AI.', href: 'https://eur-lex.europa.eu/eli/reg/2024/1689/oj' },
				{ cite: 'Regulation (EU) 2016/679, the General Data Protection Regulation, Article 20', note: 'The right to data portability, one existing basis for taking your records with you.', href: 'https://eur-lex.europa.eu/eli/reg/2016/679/oj' }
			]
		},
		{
			title: 'Speculative design',
			items: [
				{ cite: 'Anthony Dunne and Fiona Raby, Speculative Everything (2013)', note: 'On design as a way of asking questions about possible futures.' }
			]
		}
	];
</script>

<svelte:head><title>Further reading · THIS IS NOT YOURS.</title></svelte:head>

<div class="wrap">
	<section class="res-intro">
		<p class="eyebrow">Further reading</p>
		<h1>For the questions <em>that stay with you.</em></h1>
		<p class="res-lede">A short, starting list. It is not exhaustive, and inclusion is not endorsement of this project by any author.</p>
	</section>

	{#each groups as g (g.title)}
		<section class="res-section">
			<h2>{g.title}</h2>
			<ul>
				{#each g.items as it (it.cite)}
					<li>
						<p class="cite">{#if it.href}<a href={it.href} rel="noopener noreferrer" target="_blank">{it.cite}</a>{:else}{it.cite}{/if}</p>
						<p class="note">{it.note}</p>
					</li>
				{/each}
			</ul>
		</section>
	{/each}
	<p class="fine">Please check editions and links before citing in publications.</p>
</div>

<style>
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: 1.1rem;
		max-width: 44rem;
	}
	.cite {
		font-family: var(--serif);
		font-size: 1.35rem;
		line-height: 1.25;
		margin: 0 0 0.2rem;
	}
	.note {
		color: var(--charcoal-soft);
		margin: 0;
		font-size: 0.95rem;
	}
</style>
