# AGENTS.md — Web

Rules for `apps/web`. The root `AGENTS.md` rules also apply here.

## Stack

- React with Vite, running on Bun
- Tailwind CSS v4 (`@tailwindcss/vite`)
- Lint: oxlint

## Commands

```bash
bun dev         # start the dev server
bun run build   # production build
bun preview     # preview the production build
bun lint        # lint
```

## Organization

To be defined in stage 3 of `stage.md` (folders, components, layouts, routing and data layer).

## Conventions

- Design tokens (colors, typography, spacing, radius, motion) come from `.docs/layout/components.md` and live in the Tailwind `@theme`. Do not use raw colors or sizes in components.
- Text shown to the user is in pt-BR, following the Figma copy. Everything else in code is in English.
- Every request sends the `X-Timezone` header with the browser timezone.
- API errors are handled by their `code`, mapped to the pt-BR messages from the Figma.
