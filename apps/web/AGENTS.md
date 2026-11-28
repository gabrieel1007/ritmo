# AGENTS.md — Web

Rules for `apps/web`. The root `AGENTS.md` rules also apply here.

## Changing this file

- An AI agent never changes this file on its own. Before adding, changing or removing anything here, it shows the user what it wants to change and why, and waits for explicit authorization. An authorization covers only that change.

## Stack

- React 19 + Vite 8 on Bun, Tailwind CSS v4 (`@tailwindcss/vite`)
- Routing: React Router
- UI primitives: Base UI (`@base-ui-components/react`), styled only with the tokens
- Icons: Lucide (`lucide-react`), stroke 1.5, 16px inside labelled buttons, 20px in icon-only buttons
- Forms: react-hook-form + zod, with the schemas from `@ritmo/schemas`
- Server state: TanStack Query

## Commands

```bash
bun dev         # start the dev server
bun run build   # production build
bun preview     # preview the production build
```

## Project structure

```
src/
├── main.tsx              Mounts <App />
├── app.tsx               Providers (query client, toast) and the router
├── index.css             Tailwind import + @theme tokens (from .docs/layout/components.md §10)
├── layouts/              access-layout.tsx (centered column), app-layout.tsx (header + two columns)
├── pages/                One folder per route
│   └── <page>/
│       ├── <page>.page.tsx
│       └── components/   Components used only by this page
├── components/
│   └── ui/               Primitives built on Base UI (button, icon-button, text-field,
│                         password-field, stepper, progress-bar, drawer, confirm-dialog,
│                         toast, alert, avatar, skeleton)
└── lib/
    ├── api/              API client (credentials, X-Timezone), query keys
    ├── errors.ts         API error code → pt-BR message
    └── dates.ts          "22 a 28 de novembro", "Hoje (26 de novembro)", "21:40"
```

### Routes

Every screen below is its own page and route.

| Page folder       | Route              | Layout | Screens (`docs/design/screens/`)     |
| ----------------- | ------------------ | ------ | ------------------------------------ |
| `sign-in`         | `/entrar`          | access | 01, 02 · mobile 09, 10               |
| `sign-up`         | `/criar-conta`     | access | 03 · mobile 11                       |
| `forgot-password` | `/recuperar-senha` | access | 04 · mobile 12                       |
| `confirm-email`   | `/confirmar-email` | access | 05 · mobile 13                       |
| `reset-password`  | `/nova-senha`      | access | 06 · mobile 14                       |
| `expired-link`    | `/link-expirado`   | access | 07 · mobile 15                       |
| `week`            | `/`                | app    | 16–25 (first goal 17) · mobile 26–34 |
| `goals`           | `/metas`           | app    | 46–67                                |

- "Cadastrar meta" (35–45) and "Editar meta" (60–67) are drawers, and "Excluir meta" (47–57) is a confirm dialog. They open over their page and have no route.
- Routes under the app layout require a session: without one, or on `401`, the user goes to `/entrar`.
- Route paths are in pt-BR; page folders, files and components are in English.

## Naming

- Files and folders in kebab-case, English: `goal-chip.tsx`, `history-item.tsx`.
- Components are named exports in PascalCase (`export function GoalChip`); never a default export.
- Every text shown to the user is in pt-BR, following the Figma copy.

## Components

- A component used by one page lives in that page's `components/`. It moves to `src/components/` only when a second page uses it.
- Design tokens (colors, typography, spacing, radius, motion) come from `.docs/layout/components.md` and live in the Tailwind `@theme`. Never use a raw Tailwind palette class (`zinc-900`, `lime-400`) or a hex value in a component.
- Icon-only buttons always have `aria-label` and a tooltip.
- Focus ring only with the keyboard (`focus-visible`), color `focus`.
- Loading keeps the component size: spinner + gerund ("Salvando…").
- Selecting never changes the font weight.
- Respect `prefers-reduced-motion`: no animation when it is on.

## Data, loading and errors

- Every request sends the `X-Timezone` header with the browser timezone.
- Skeletons stand in for data only, in the shape of the final content (chips, history rows, goal rows). No spinner or "Carregando..." for a whole page.
- No artificial delays (`setTimeout`/sleep) to pad loading states.
- API errors are handled by their `code`, mapped to the pt-BR messages in `lib/errors.ts`. Validation errors use the `fields` of the `422` to mark the right input.
