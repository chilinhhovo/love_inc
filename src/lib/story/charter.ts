/**
 * The visitor's charter: a poster built from the companion they made and the rules they changed.
 * Generated entirely in the browser.
 */
import { colorById, protections, type Protection } from './script.ts';
import type { Story } from './state.svelte.ts';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/’/g, '&#8217;');

function wrap(text: string, max: number): string[] {
	const out: string[] = [];
	let line = '';
	for (const w of text.split(' ')) {
		if ((line + ' ' + w).trim().length > max) {
			out.push(line.trim());
			line = w;
		} else line += ' ' + w;
	}
	if (line.trim()) out.push(line.trim());
	return out;
}

export function charterSummary(s: Story): { chosen: Protection[] } {
	return { chosen: protections.filter((p) => s.protections.includes(p.id)) };
}

export function charterText(s: Story): string {
	const { chosen } = charterSummary(s);
	return [
		'WHO SHOULD OWN AN ARTIFICIAL RELATIONSHIP?',
		'',
		...(chosen.length ? chosen.map((p) => `■ ${p.title}`) : ['(No rules changed.)']),
		'',
		'From THIS IS NOT YOURS., an interactive artwork by Love, Inc., a fictional company and public-interest campaign.'
	].join('\n');
}

const FONT = "'Archivo', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif";

export function charterSvg(s: Story): string {
	const { chosen } = charterSummary(s);
	const W = 1080;
	const H = 1350;
	const d = s.design;
	const c = colorById(d.color);
	const name = esc((d.name || 'IT').toUpperCase());
	const cw = 180 * d.w;
	const ch = 180 * d.h;
	const r = (Math.min(cw, ch) / 2) * d.round;
	const cx = 850;
	const cy = 220;
	const eye = 14 + 20 * d.bold;

	const rows: string[] = [];
	let y = 700;
	protections.forEach((p, i) => {
		const on = chosen.includes(p);
		rows.push(`<rect x="60" y="${y - 54}" width="${W - 120}" height="3" fill="#141414"/>`);
		rows.push(`<text x="60" y="${y - 18}" font-family="${FONT}" font-weight="700" font-size="20" fill="#141414">${String(i + 1).padStart(2, '0')}</text>`);
		wrap(p.title.toUpperCase(), 30).forEach((l, j) => {
			rows.push(`<text x="130" y="${y + j * 46}" font-family="${FONT}" font-weight="900" font-size="46" fill="#141414" opacity="${on ? 1 : 0.28}">${esc(l)}</text>`);
		});
		rows.push(`<rect x="${W - 130}" y="${y - 36}" width="70" height="36" fill="${on ? '#141414' : 'none'}" stroke="#141414" stroke-width="4"/>`);
		y += 140;
	});

	return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="#E8FF00"/>
  <text x="60" y="190" font-family="${FONT}" font-weight="900" font-size="150" letter-spacing="-4" fill="#141414">WHO</text>
  <text x="60" y="320" font-family="${FONT}" font-weight="900" font-size="150" letter-spacing="-4" fill="#141414">OWNS</text>
  <text x="60" y="450" font-family="${FONT}" font-weight="900" font-size="150" letter-spacing="-4" fill="#141414">${name.length > 7 ? name.slice(0, 7) + '…' : name}?</text>
  <rect x="${cx - cw / 2}" y="${cy - ch / 2}" width="${cw}" height="${ch}" rx="${r}" fill="${c.hex}" stroke="#141414" stroke-width="${c.id === 'acid' ? 4 : 0}"/>
  <rect x="${cx - cw * 0.2 - eye / 2}" y="${cy - ch * 0.1 - eye / 2}" width="${eye}" height="${eye}" fill="${c.ink}"/>
  <rect x="${cx + cw * 0.2 - eye / 2}" y="${cy - ch * 0.1 - eye / 2}" width="${eye}" height="${eye}" fill="${c.ink}"/>
  <rect x="${cx - cw * 0.09}" y="${cy + ch * 0.17}" width="${cw * 0.18}" height="5" fill="${c.ink}"/>
  <text x="60" y="560" font-family="${FONT}" font-weight="700" font-size="22" letter-spacing="2" fill="#141414">MY RULES FOR ARTIFICIAL RELATIONSHIPS</text>
  ${rows.join('\n  ')}
  <rect x="0" y="${H - 110}" width="${W}" height="110" fill="#141414"/>
  <text x="60" y="${H - 62}" font-family="${FONT}" font-weight="900" font-size="30" fill="#F4F3ED">THIS IS NOT YOURS.</text>
  <text x="60" y="${H - 30}" font-family="${FONT}" font-size="17" fill="#F4F3ED" opacity="0.7">Love, Inc. is fictional: a public-interest advocacy project. Made in your browser. Nothing was uploaded.</text>
</svg>`;
}

/** Rasterise the charter SVG to PNG in the browser. */
export async function charterPng(s: Story): Promise<Blob> {
	const url = URL.createObjectURL(new Blob([charterSvg(s)], { type: 'image/svg+xml' }));
	try {
		const img = new Image();
		img.decoding = 'async';
		await new Promise<void>((res, rej) => {
			img.onload = () => res();
			img.onerror = () => rej(new Error('Could not render charter'));
			img.src = url;
		});
		const c = document.createElement('canvas');
		c.width = 1080;
		c.height = 1350;
		c.getContext('2d')!.drawImage(img, 0, 0);
		return await new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('PNG failed'))), 'image/png'));
	} finally {
		URL.revokeObjectURL(url);
	}
}
