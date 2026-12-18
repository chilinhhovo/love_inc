# Contributing to Someone who understands you

Thank you for helping. This is a public-interest project, so a few principles come before code.

## Principles

1. **Keep the fiction disclosed.** Never remove or hide the persistent "Fictional simulation" disclosure or the reveal in the final scene.
2. **Collect nothing.** No free-text inputs in the simulation, no analytics, no external requests, no forms that ask for personal data.
3. **No generative AI in the companion.** The dialogue must stay scripted and inspectable.
4. **No claims about real companies** without dated, verifiable evidence and a right of reply.
5. **Be kind to users.** Critique business models and power, never the people who use AI companions.

## Workflow

```bash
npm install
npm run dev
npm run check   # must pass with no errors before a pull request
npm run build
```

- Story copy goes in `src/lib/story/script.ts`; resource data in `src/lib/data/`. Keep components presentation-only where possible.
- Match the art direction: warm cream, muted rose, deep burgundy and charcoal; hand-drawn edges; restrained motion; no alarm colours or dystopian imagery.
- Test keyboard navigation and `prefers-reduced-motion` for any interactive change.
- Translations are very welcome: add a copy of `script.ts` and the data modules per locale and open an issue to discuss routing.
