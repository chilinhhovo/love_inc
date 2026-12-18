import{B as e,E as t,F as n,G as r,J as i,L as a,M as o,O as s,P as c,Q as l,R as u,U as d,X as f,Z as p,g as m,h,it as g,j as _,o as v,q as y,rt as b,u as x,w as S,y as C}from"../chunks/B2re7oom.js";import{t as w}from"../chunks/D_2lWnvN.js";import"../chunks/x0Jw9ZVJ.js";import{_ as T,y as E}from"../chunks/BimbOnlG.js";import{r as D}from"../chunks/Dl9N8Yhy.js";import{n as O,t as k}from"../chunks/Cp7S6HwK.js";var A=`Love, Inc. is fictional. “THIS IS NOT YOURS.” is an interactive artwork and public-interest advocacy project. It illustrates possible risks and does not document the practices of any specific company.`,j=[{id:`yours`,lines:[`THIS IS`,`YOURS.`],bg:`#233CFF`,fg:`#F4F3ED`,accent:`#FF532D`},{id:`update`,lines:[`UPDATE`,`COMPLETE.`],bg:`#FF532D`,fg:`#141414`,accent:`#F4F3ED`},{id:`own`,lines:[`YOU DON’T`,`OWN IT.`],bg:`#141414`,fg:`#F4F3ED`,accent:`#E8FF00`},{id:`question`,lines:[`WHO SHOULD`,`OWN AN`,`ARTIFICIAL`,`RELATIONSHIP?`],bg:`#E8FF00`,fg:`#141414`,accent:`#233CFF`}],M=e=>e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/’/g,`&#8217;`);function N(e){let t=j.find(t=>t.id===e)??j[0],n=Math.max(...t.lines.map(e=>e.length)),r=Math.min(190,Math.floor(980/(n*.6))),i=`'Archivo', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif`,a=t.lines.map((e,n)=>`<text x="40" y="${120+r*.86*(n+1)}" font-family="${i}" font-weight="900" font-size="${r}" letter-spacing="-${r*.03}" fill="${t.fg}">${M(e)}</text>`).join(`
  `);return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1414" width="1000" height="1414">
  <rect width="1000" height="1414" fill="${t.bg}"/>
  <text x="40" y="70" font-family="${i}" font-weight="900" font-size="22" letter-spacing="2" fill="${t.fg}">LOVE, INC.</text>
  <text x="960" y="70" text-anchor="end" font-family="${i}" font-weight="700" font-size="22" letter-spacing="2" fill="${t.fg}">THIS IS NOT YOURS.</text>
  ${a}
  <rect x="640" y="1000" width="240" height="190" rx="${t.id===`update`?95:0}" fill="${t.accent}"/>
  <rect x="698" y="1060" width="26" height="26" fill="#141414"/>
  <rect x="794" y="1060" width="26" height="26" fill="#141414"/>
  <rect x="40" y="1330" width="920" height="3" fill="${t.fg}"/>
  <text x="40" y="1370" font-family="${i}" font-size="14" fill="${t.fg}">${M(A.replace(/“|”/g,`"`))}</text>
</svg>`}var P=()=>`# THIS IS NOT YOURS. — exhibition guide

${A}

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
`,F=()=>`# THIS IS NOT YOURS. — discussion prompts

${A}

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
${T.map((e,t)=>`${9+t}. ${e.title}. What would it take to make this real, and who would enforce it?`).join(`
`)}

## Facilitation notes
- Don't ask participants to disclose personal experiences of loneliness, grief or companion use. Invite general reflection.
- Treat companion users with respect. The questions are about design and power.
`,I=()=>[`# A proposed charter for artificial relationships`,``,A,``,...T.flatMap((e,t)=>[`## Article ${t+1}. ${e.title}`,``,e.text,``]),`This charter is a proposal for public discussion, not legal advice.`].join(`
`),L=[{id:`script`,group:`The piece`,title:`Complete script`,description:`Every word of the experience, with all branches.`,filename:`this-is-not-yours-script.md`,mime:`text/markdown`,content:E,preview:!0},...j.map(e=>({id:`poster-${e.id}`,group:`The piece`,title:`Poster: ${e.lines.join(` `)}`,description:`A-series vector poster (SVG). Scales to A1.`,filename:`poster-${e.id}.svg`,mime:`image/svg+xml`,content:()=>N(e.id)})),{id:`exhibition`,group:`Exhibiting it`,title:`Exhibition guide`,description:`Setup, scene summary, wall label, safeguards and accessibility.`,filename:`exhibition-guide.md`,mime:`text/markdown`,content:P,preview:!0},{id:`prompts`,group:`Exhibiting it`,title:`Discussion prompts`,description:`Prompts for workshops, seminars and gallery talks.`,filename:`discussion-prompts.md`,mime:`text/markdown`,content:F,preview:!0},{id:`charter`,group:`Advocacy`,title:`Proposed charter`,description:`The four protections, as articles.`,filename:`charter-for-artificial-relationships.md`,mime:`text/markdown`,content:I,preview:!0},{id:`methodology`,group:`Advocacy`,title:`Assessment methodology`,description:`Six categories and scoring criteria for evaluating companion products.`,filename:`companion-accountability-methodology.md`,mime:`text/markdown`,content:D}],R=j.map(e=>e.id),z=s(`<figure class="svelte-1434ok6"><div class="poster svelte-1434ok6" aria-hidden="true"></div> <figcaption class="svelte-1434ok6"><span> </span> <button class="linkish svelte-1434ok6">SVG</button></figcaption></figure>`),B=s(`<div class="posters svelte-1434ok6"></div>`),V=s(`<details class="svelte-1434ok6"><summary class="svelte-1434ok6">Preview</summary> <pre tabindex="0" role="region" class="svelte-1434ok6"> </pre></details>`),H=s(`<article class="item svelte-1434ok6"><div class="head svelte-1434ok6"><div><h3 class="svelte-1434ok6"> </h3> <p class="desc svelte-1434ok6"> </p> <p class="file svelte-1434ok6"> </p></div> <div class="acts svelte-1434ok6"><button class="btn-line">Download</button> <button class="btn-line"> </button></div></div> <!></article>`),U=s(`<section class="res-section"><h2> </h2> <!> <div class="items svelte-1434ok6"></div></section>`),W=s(`<div class="wrap"><section class="res-intro"><p class="eyebrow">Open exhibition toolkit</p> <h1>Bring the piece to <em>your audience.</em></h1> <p class="res-lede">For museums, universities and digital-rights organisations: the full script, posters, an installation guide, discussion
			prompts, the charter and the assessment method. Free to use and adapt.</p> <div><button class="btn-line btn-solid">Download everything</button></div></section> <!> <section class="res-section res-prose" aria-labelledby="repro-h"><h2 id="repro-h">Reproduce it</h2> <ol><li>Get the source (see <a>About · Source</a>).</li> <li>Run <code class="svelte-1434ok6">npm install</code> then <code class="svelte-1434ok6">npm run build</code>. The <code class="svelte-1434ok6">build/</code> folder is static and works offline.</li> <li>All words live in <code class="svelte-1434ok6">src/lib/story/script.ts</code>. Translate or adapt without touching the scenes.</li> <li>Install on a kiosk; reset between visitors with <code class="svelte-1434ok6">?reset</code>. Keep the fictional-simulation notice visible.</li></ol></section></div>`);function G(s,_){l(_,!0);let T=[...new Set(L.map(e=>e.group))],E=i(null);async function D(e,t){await k(t)&&(y(E,e,!0),setTimeout(()=>y(E,null),2e3))}let A=()=>L.forEach(e=>O(e.filename,e.content(),e.mime));var j=W();x(`1434ok6`,e=>{d(()=>{c.title=`Exhibition toolkit · THIS IS NOT YOURS.`})});var M=n(j),P=u(n(M),6),F=a(P);g(M);var I=u(M,2);m(I,16,()=>T,e=>e,(i,s)=>{var c=U(),l=n(c),d=a(l,!0),p=u(l,2),_=i=>{var s=B();m(s,20,()=>R,e=>e,(i,s)=>{let c=f(()=>L.find(e=>e.id===`poster-${s}`));var l=z(),d=n(l);h(d,()=>N(s),!0),g(d);var p=u(d,2),m=n(p),_=a(m,!0),v=u(m,2);g(p),g(l),r(()=>S(_,e(c).title)),o(`click`,v,()=>O(e(c).filename,e(c).content(),e(c).mime)),t(i,l)}),g(s),t(i,s)};C(p,e=>{s===`The piece`&&e(_)});var y=u(p,2);m(y,21,()=>L.filter(e=>e.group===s&&!e.id.startsWith(`poster-`)),e=>e.id,(i,s)=>{var c=H(),l=n(c),d=n(l),f=n(d),p=a(f,!0),m=u(f,2),h=a(m,!0),_=u(m,2),y=a(_,!0);g(d);var b=u(d,2),x=n(b),w=u(x,2),T=a(w,!0);g(b),g(l);var k=u(l,2),A=i=>{var o=V(),c=u(n(o),2),l=a(c,!0);g(o),r(t=>{v(c,`aria-label`,`${e(s).title??``} preview`),S(l,t)},[()=>e(s).content()]),t(i,o)};C(k,t=>{e(s).preview&&t(A)}),g(c),r(()=>{S(p,e(s).title),S(h,e(s).description),S(y,e(s).filename),S(T,e(E)===e(s).id?`Copied`:`Copy`)}),o(`click`,x,()=>O(e(s).filename,e(s).content(),e(s).mime)),o(`click`,w,()=>D(e(s).id,e(s).content())),t(i,c)}),g(y),g(c),r(()=>{v(c,`aria-labelledby`,`g-${s??``}`),v(l,`id`,`g-${s??``}`),S(d,s)}),t(i,c)});var G=u(I,2),K=u(n(G),2),q=n(K),J=u(n(q));b(),g(q),b(6),g(K),g(G),g(j),r(e=>v(J,`href`,`${e??``}#source`),[()=>w(`/(resources)/about`)]),o(`click`,F,A),t(s,j),p()}_([`click`]);export{G as component};