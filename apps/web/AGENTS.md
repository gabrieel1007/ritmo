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

The code is organized **by feature**, like the API modules (`auth`, `goals`, `week`). Everything outside `features/` is shared: being at the same level as `features/` already says so.

```
src/
├── main.tsx                  Mounts <App />
├── app.tsx                   Providers (query client, toast) and the router (composition root)
├── index.css                 Tailwind import + @theme tokens (from .docs/layout/components.md §10)
├── features/
│   └── <feature>/            auth, goals, week
│       ├── pages/            <page>.page.tsx, one per route
│       ├── components/       Components used only by this feature
│       ├── hooks/            Hooks used only by this feature
│       ├── api/              API calls used only by this feature
│       └── lib/              Helpers used only by this feature
├── ui/                       Primitives built on Base UI (button, icon-button, text-field,
│                             password-field, stepper, progress-bar, drawer, confirm-dialog,
│                             toast, alert, avatar, skeleton, tooltip, text-link)
├── components/               Components used by more than one feature or by a layout
├── layouts/                  access-layout.tsx (centered column), app-layout.tsx (header + two columns)
├── api/                      API client (credentials, X-Timezone), query keys, and API calls
│                             used by more than one feature or by a layout
└── lib/                      errors.ts (error code → pt-BR message), dates.ts, use-online.ts, …
```

Only create the subfolders a feature needs.

### Dependency rules

- A feature never imports from another feature. When a second feature (or a layout) needs something, it moves out of `features/` to the shared folder of its kind (`components/`, `api/`, `lib/`, …).
- The shared folders (`ui/`, `components/`, `layouts/`, `api/`, `lib/`) never import from `features/`.
- Only `app.tsx` imports from both, to build the router.

### Routes

Every screen below is its own page and route.

| Page (in `features/`)                 | Route              | Layout | Screens (`docs/design/screens/`)     |
| ------------------------------------- | ------------------ | ------ | ------------------------------------ |
| `auth/pages/sign-in.page.tsx`         | `/entrar`          | access | 01, 02 · mobile 09, 10               |
| `auth/pages/sign-up.page.tsx`         | `/criar-conta`     | access | 03 · mobile 11                       |
| `auth/pages/forgot-password.page.tsx` | `/recuperar-senha` | access | 04 · mobile 12                       |
| `auth/pages/confirm-email.page.tsx`   | `/confirmar-email` | access | 05 · mobile 13                       |
| `auth/pages/reset-password.page.tsx`  | `/nova-senha`      | access | 06 · mobile 14                       |
| `auth/pages/expired-link.page.tsx`    | `/link-expirado`   | access | 07 · mobile 15                       |
| `week/pages/week.page.tsx`            | `/`                | app    | 16–25 (first goal 17) · mobile 26–34 |
| `goals/pages/goals.page.tsx`          | `/metas`           | app    | 46–67                                |

- "Cadastrar meta" (35–45) and "Editar meta" (60–67) are drawers, and "Excluir meta" (47–57) is a confirm dialog. They open over their page and have no route.
- Routes under the app layout require a session: without one, or on `401`, the user goes to `/entrar`.
- Route paths are in pt-BR; feature folders, files and components are in English.

## Naming

- Files and folders in kebab-case, English: `goal-chip.tsx`, `history-item.tsx`.
- Components are named exports in PascalCase (`export function GoalChip`); never a default export.
- Every text shown to the user is in pt-BR, following the Figma copy.

## Components

- A component used by one feature lives in that feature's `components/`. It moves to `src/components/` only when a second feature or a layout uses it.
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
- API errors are handled by their `code`, mapped to the pt-BR messages in `src/lib/errors.ts`. Validation errors use the `fields` of the `422` to mark the right input.
