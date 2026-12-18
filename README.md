# THIS IS NOT YOURS.

*Love, Inc. An interactive artwork about ownership, attachment and artificial relationships.*

You make something personal. You come to feel it is yours. Then you discover that somebody else controls it.

Five full-screen compositions, two to three minutes. Each advances only when the visitor does something. **Love, Inc. is fictional**: the piece is part of a public-interest advocacy campaign. It shows possible risks of commercial AI companionship and does not document any real company.

Built with SvelteKit, TypeScript, SVG and CSS. One variable typeface (Archivo, bundled). No back end, no accounts, no analytics, no external AI.

## Safeguards

- **Disclosed throughout.** A "Fictional simulation" label stays on screen from first to last. It opens to explain that the companion is not alive, not sentient and not an AI.
- **Collects nothing.** The only typed input is the character's name. Every memory is something the visitor did in the piece. Choices are saved in `localStorage` only, under `this-is-not-yours:v1`, and never leave the browser. Add `?reset` to the URL, or use the button on the About page, to clear them.
- **Deterministic.** Every line comes from one script file. No model, API key or network call is involved.
- **No invented data.** The resources contain the assessment method and real references only. No companies are scored.

## The compositions

| # | Field | Component | What happens |
|---|-------|-----------|--------------|
| 1 | Ultramarine | `Make.svelte` | **THIS IS YOURS.** Shape the character with selection handles, drag a colour onto it, set its temperament on a two-axis pad, name it. It reacts at once. |
| 2 | Off-white | `Know.svelte` | **IT KNOWS YOU.** Three exchanges (a word, a rhythm, a gift). Each leaves a memory object you can move and open. Playing with them triggers the update. |
| 3 | Vermilion | `Lose.svelte` | **UPDATE COMPLETE.** An ordinary system dialog. The character is replaced; two memories are deleted, two reduced to data. Every control now gives a little and springs back. Then: YOU MADE IT. YOU NAMED IT. YOU REMEMBER IT. YOU DON'T OWN IT. |
| 4 | Black / off-white | `Own.svelte` + `Board.svelte` | **A RELATIONSHIP. SOMEONE ELSE'S PROPERTY.** Drag the companion, its personality, memories and future to YOU. They hit the line and snap back with the clause that holds them. |
| 5 | Acid yellow | `Rules.svelte` + `Board.svelte` | **IT DOESN'T HAVE TO BE THIS WAY.** Switch on four rules; each hands objects back across the line. |
| — | Black | `End.svelte` | **WHO SHOULD OWN AN ARTIFICIAL RELATIONSHIP?** The campaign, a downloadable personal charter, resources. |

Resources live outside the piece in `src/routes/(resources)/`: `/charter`, `/methodology`, `/toolkit`, `/reading` and `/about`.

## Structure

```
src/
  app.css                  palette, type, the one button
  lib/
    config.ts              REPO_URL (set this before publishing)
    story/
      script.ts            every word: the single source of copy
      state.svelte.ts      stage, design, answers, attempts, rules; hydrate/persist/reset
      charter.ts           charter text, SVG poster and PNG
    components/
      Creature.svelte      the companion: procedural SVG, selection handles, locked rubber-band mode
      Headline.svelte      kinetic type: per-letter weight/width react to the pointer
      Memory.svelte        a memory object: drag, open, altered, deleted
      Bond.svelte          companion + memories composition (shared by 2 and 3)
      Board.svelte         YOU | THE COMPANY; landscape left/right, portrait top/bottom
      Pad.svelte           two-axis control (normal or locked)
      Say.svelte           the companion's typed-out voice
      Disclosure.svelte    the persistent fictional-simulation notice
      scenes/              one component per composition
    data/                  tracker (methodology) and toolkit (posters, guides)
    utils/                 download helpers, reduced-motion state
  routes/
    +page.svelte           the sequence: stage machine, colour wipes, top bar
    (resources)/           charter, methodology, toolkit, reading, about
```

### How it works

- **Sequence, not scroll.** `+page.svelte` renders one composition at a time from `story.stage`. A scene calls `onnext` only after a meaningful action. Scenes change with a hard colour wipe, except the update, which cuts in without warning.
- **Transfer of control.** The same `Creature` and `Pad` components take a `locked` prop. Locked, they still respond to the pointer, but only a fraction, and spring back on release. The board's company objects meet exponential resistance and a wall at the dividing line.
- **Kinetic type.** Archivo's `wdth` and `wght` axes are set per letter from pointer distance. After the update the type stops responding.
- **Accessibility.** Handles, pad, memories and board objects all work with arrow keys; buttons and switches with Enter and Space. Refusals and rules are announced through `aria-live`. A skip link jumps to the ending. Under reduced motion the character holds still, type stops reacting and wipes become cuts.

## Develop

Requires Node 20+.

```bash
pnpm install
pnpm dev          # http://localhost:5173
pnpm check        # type and a11y check
pnpm build        # static site in build/
pnpm preview
```

This project uses **SvelteKit 3**:

- Configuration lives in `vite.config.ts`. There is no `svelte.config.js`.
- Library code is imported through the Node subpath alias `#lib/*` (declared in `package.json` `imports`). Write `.ts` imports with their extension, e.g. `import { story } from '#lib/story/state.svelte.ts'`.

### Deploy

The site is fully prerendered with `@sveltejs/adapter-static`. Pushing to `main` builds and deploys it to GitHub Pages using the workflow in `.github/workflows/deploy-pages.yml`. In the repository's **Settings → Pages**, set **Build and deployment → Source** to **GitHub Actions**. The first deployment will then be available at `https://chilinhhovo.github.io/love_inc/`.

```bash
BASE_PATH=/love_inc pnpm build
```

For another static host or a differently named GitHub repository, set `BASE_PATH` to the host's sub-path (or leave it empty when serving from a domain root). Update `REPO_URL` in `src/lib/config.ts` if the repository URL changes.

## Editing the piece

All copy lives in `src/lib/story/script.ts`: the companion's lines, the three exchanges, the update's refusals, the board's objects and clauses, the four rules and the ending. The toolkit exports it as a readable script (`scriptAsMarkdown()`). Keep every memory something the visitor actually does inside the piece. Do not add further free-text input.

## Licence

Code: MIT. Text and posters: CC BY 4.0. See `LICENSE`.
