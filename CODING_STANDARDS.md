# Coding Standards

These standards apply to original portfolio source code in this repository.

## Type safety and data

- Keep strict TypeScript. `noUnusedLocals` and `noUnusedParameters` remain build failures.
- Public facts and links live in typed modules under `src/data/`; components render that data instead of duplicating it.
- null means omit an unavailable control. Never substitute `#`, an empty string, or a known-dead URL.
- Derive counts and labels from their source data instead of maintaining parallel literals.

## Semantics and accessibility

- Every section has an `h1` or `h2`, and heading levels do not skip.
- All interactive behavior works with a keyboard, has a visible focus indicator, and clears the fixed header when focused or targeted.
- Body text, labels, signal text, controls, and focus indicators meet WCAG AA contrast in both themes.
- Controls expose names and state through native semantics or ARIA; labels describe actions rather than color alone.

## Tokens and themes

- Semantic colors remain synchronized between `tailwind.config.js` and `src/design/tokens.css`.
- Dark uses page `#08080A`, foreground `#F4F1EA`, and signal `#E8A33D`; light uses page `#F4F7F9`, foreground `#111820`, and signal `#8B5200`.
- New UI uses semantic tokens, not isolated hex colors. Amber is a signal, not decoration.
- Component classes live in `@layer components` so utilities can override them.

## Motion and the Build Engine

- Every animation honors `prefers-reduced-motion`; the reduced path renders useful static content.
- The site has one live Canvas. It is lazy, desktop-only, capped at DPR 2, and unmounted when unavailable or out of scope rather than hidden with CSS.
- `useFrame` reads mutable refs rather than React state, and a demand loop explicitly calls `invalidate()`.
- Build Engine changes preserve the static fallback, geometry disposal, inert scene layer, and measured text contrast.

## Privacy and automation

- Do not publish private IBM or client material, repositories, endpoints, ticket identifiers, colleague names, screenshots, or operational workflow.
- Public claims distinguish authored engineering from work that Rahul only verified.
- Automated contact checks use intercepted Formspree requests; test data never reaches the public endpoint.
- External demo capture requires a product-specific readiness signal and fails closed to authored media.

## Required gates

Run all of these against a live development server before completion:

```bash
npm run build
npm run lint
npm run verify
npm run measure
npm run capture -- --site-only
```

Inspect the generated review captures. A green command is not evidence when the user-visible result is wrong.
