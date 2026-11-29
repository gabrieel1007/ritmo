# AGENTS.md — Web

Rules for `apps/web`. The root `AGENTS.md` rules also apply here.

## Changing this file

- An AI agent never changes this file on its own. Before adding, changing or removing anything here, it shows the user what it wants to change and why, and waits for explicit authorization. An authorization covers only that change.

## Stack

- React 19 + Vite 8 on Bun, Tailwind CSS v4 (`@tailwindcss/vite`)
- Routing: React Router
- UI primitives: Base UI (`@base-ui/react`), styled only with the tokens
- Icons: Lucide (`lucide-react`), stroke 1.5, 16px inside labelled buttons, 20px in icon-only buttons
- Forms: react-hook-form + zod, with the schemas from `@ritmo/schemas`
- Server state: TanStack Query

## Commands

```bash
bun dev                # start the dev server (Vite, with the /api proxy)
bun run build          # type check and production build (dist/)
bun preview            # preview the production build (no /api proxy)
bun run build:server   # bundle the production server (dist-server/server.js)
bun start              # run the production server
bun run typecheck      # type check only
bun run test           # unit tests (bun test)
```

## Environment variables

| Variable           | Used by                                   | Default                 | Notes                                                                 |
| ------------------ | ----------------------------------------- | ----------------------- | --------------------------------------------------------------------- |
| `VITE_API_URL`     | Browser (`src/env.ts`, read at build time) | `/api`                  | A full URL or a path starting with `/`                                |
| `API_PROXY_TARGET` | Vite dev server (`vite.config.ts`)         | `http://localhost:3333` | Where `bun dev` forwards `/api`. Not used by the build                |
| `API_URL`          | Production server (`server/env.ts`)        | —                       | Required. Where the production server forwards `/api`                 |
| `PORT`, `STATIC_DIR` | Production server                        | `8080`, `./dist`        |                                                                       |

All of them are validated with Zod. In the browser, an invalid `VITE_API_URL` throws when the app loads; in `vite.config.ts` and in the production server, an invalid value stops the process. The template is `.env.example`.

## Project structure

The code is organized **by feature**, like the API modules (`auth`, `goals`, `week`). Everything outside `features/` is shared: being at the same level as `features/` already says so.

```
src/
├── main.tsx                  Mounts <App />
├── app.tsx                   Providers (query client, toast) and the router; pages are loaded with lazy()
├── env.ts                    Browser environment (VITE_API_URL) validated with Zod
├── index.css                 Tailwind import + @theme tokens (from .docs/web/layout.md §10)
├── features/
│   └── <feature>/            auth, goals, week
│       ├── pages/            <page>.page.tsx, one per route
│       ├── components/       Components used only by this feature
│       │   └── skeleton/     Skeletons used only by this feature, <name>-skeleton.tsx
│       ├── hooks/            Hooks used only by this feature
│       ├── api/              API calls used only by this feature
│       └── lib/              Helpers used only by this feature
├── ui/                       Primitives built on Base UI (button, icon-button, text-field,
│                             password-field, stepper, progress-bar, drawer, confirm-dialog,
│                             toast, alert, avatar, skeleton, tooltip, text-link)
├── components/               Components used by more than one feature or by a layout
│   └── skeleton/             Skeleton pieces shared by features and layouts (button, input, text, …)
├── layouts/                  access-layout.tsx (centered column), app-layout.tsx (composes the
│                             session guard, app header, main area and mobile register button)
├── api/                      API client (credentials, X-Timezone), query keys, and API calls
│                             used by more than one feature or by a layout
└── lib/                      Helpers and hooks shared by features and layouts: errors.ts (error
                              code → pt-BR message), dates.ts, use-online.ts, use-session-guard.ts,
                              use-sign-out.ts, use-register-goal-state.ts, use-goal-form.ts,
                              use-create-goal-form.ts, goal-messages.ts, week-cache.ts, …
```

Outside `src/`:

```
apps/web/
├── server/                   Production server (Bun.serve): index.ts serves dist/ and forwards /api
│                             to API_URL; env.ts validates its environment
├── vite.config.ts            Tailwind and React plugins, /api proxy for dev, and the vendor chunks
├── test/                     Unit tests, mirroring src/ (see Tests)
├── bunfig.toml               Test root and preload
├── tsconfig.test.json        Type check of the tests (bun and vite/client types)
├── Dockerfile                Builds the app and the server; the image runs server.js on port 8080
└── .env.example              Environment variables template
```

Only create the subfolders a feature needs.

### Dependency rules

- A feature never imports from another feature. When a second feature (or a layout) needs something, it moves out of `features/` to the shared folder of its kind (`components/`, `api/`, `lib/`, …).
- The shared folders (`ui/`, `components/`, `layouts/`, `api/`, `lib/`) never import from `features/`.
- Only `app.tsx` imports from both, to build the router.

### Routes

Every screen below is its own page and route.

| Page (in `features/`)                 | Route              | Layout | Spec (`.docs/web/telas/`)                          |
| ------------------------------------- | ------------------ | ------ | -------------------------------------------------- |
| `auth/pages/sign-in.page.tsx`         | `/entrar`          | access | `entrar.md`, `estados-acesso.md`                   |
| `auth/pages/sign-up.page.tsx`         | `/criar-conta`     | access | `criar-conta.md`, `estados-acesso.md`              |
| `auth/pages/forgot-password.page.tsx` | `/recuperar-senha` | access | `esqueci-senha.md`                                 |
| `auth/pages/confirm-email.page.tsx`   | `/confirmar-email` | access | `confira-email.md`                                 |
| `auth/pages/reset-password.page.tsx`  | `/nova-senha`      | access | `nova-senha.md`                                    |
| `auth/pages/expired-link.page.tsx`    | `/link-expirado`   | access | `link-expirado.md`                                 |
| `week/pages/week.page.tsx`            | `/`                | app    | `semana.md`, `primeira-meta.md`, `estados-semana.md` |
| `goals/pages/goals.page.tsx`          | `/metas`           | app    | `gerenciar-metas.md`                               |

- "Cadastrar meta" (`cadastrar-meta.md`) and "Editar meta" (`editar-meta.md`) are drawers, and "Excluir meta" (`excluir-meta.md`) is a confirm dialog. They open over their page and have no route.
- Routes under the app layout require a session: without one, the user goes to `/entrar`. An `UNAUTHORIZED` or `SESSION_EXPIRED` from any request does the same (`QueryCache` and `MutationCache` in `app.tsx`), with the "Sua sessão expirou" notice for `SESSION_EXPIRED`.
- Route paths are in pt-BR; feature folders, files and components are in English.
- Pages are loaded on demand: `app.tsx` imports each page with `lazy()`, and both layouts wrap the `Outlet` in `Suspense`. A new page is added the same way, never with a direct import.
- The build splits the libraries into the `react`, `forms` and `vendor` chunks (`build.rolldownOptions.output.codeSplitting` in `vite.config.ts`). A new heavy library goes into one of these groups.

## Naming

- Files and folders in kebab-case, English: `goal-chip.tsx`, `history-item.tsx`.
- Components are named exports in PascalCase (`export function GoalChip`); never a default export.
- Every text shown to the user is in pt-BR, following the Figma copy.

## Components

- A component used by one feature lives in that feature's `components/`. It moves to `src/components/` only when a second feature or a layout uses it.
- Design tokens (colors, typography, spacing, radius, motion) come from `.docs/web/layout.md` and live in the Tailwind `@theme`. Never use a raw Tailwind palette class (`zinc-900`, `lime-400`) or a hex value in a component. The only exception is a third-party brand mark, such as the Google colors in `google-icon.tsx`.
- New components and new states follow the component specs in `.docs/web/layout.md` §9, which say which token each part uses (for example, fields and the outline button use `surface`, the completed chip uses `fill-1`, toasts and the avatar use `fill-2`). When a component is not described there, match the Figma screen and add it to §9 in the same change.
- Buttons and other clickable controls have `cursor-pointer` in their classes, and `cursor-not-allowed` when disabled.
- Icon-only buttons always have `aria-label` and a tooltip.
- Focus ring only with the keyboard (`focus-visible`), color `focus`.
- Loading keeps the component size: spinner + gerund ("Salvando…").
- Selecting never changes the font weight.
- Respect `prefers-reduced-motion`: no animation when it is on.
- Scrollbars are thin and use the theme colors (`scrollbar-width` and `scrollbar-color` in `index.css`).

### Responsive layout

- Below `lg` (1024px) the app area uses a single column, scrolls as a whole page and shows the "Cadastrar meta" button fixed at the bottom.
- From `lg` the sections sit side by side, the page takes the screen height and only the sections scroll (`lg:overflow-y-auto` with `lg:*:shrink-0`, so the children never shrink). Fixed parts, such as the week progress and the divider, stay outside the scrolling area.
- The content is centered with `max-w-270` and `px-5` at every size.
- Drawers, dialogs and the access screens switch at `md`.

### Composition

- The whole web follows the composite pattern: screens are built by composing small components, each with a single responsibility, instead of large files that render and decide everything.
- A page only composes: it reads route params, places the layout and its sections, and passes data or callbacks down. It holds no business logic, mutations, optimistic updates or long markup, and it stays short.
- A component that grows past one clear responsibility (several sections, states or columns) is split into smaller components in the same `components/` folder, with a parent that composes them.
- Logic leaves components: mutations, optimistic updates, toasts and side effects go to hooks, one hook per file, in the feature `hooks/` folder or in `src/lib/` when shared by features or layouts; pure transformations (grouping, summing, building optimistic state) go to `lib/` as plain functions that can be unit tested.
- Each state of a screen (empty, error, offline, loaded) is its own component, chosen by a small parent, instead of long conditional blocks inside one component.
- Prefer passing children and small props to composed parts over adding flags that switch a component between unrelated layouts.
- Every component follows this rule, not only pages: drawers, dialogs, forms, layouts and shared components are split into parts and rebuilt by composing them as they grow.
- Split only when it is possible and needed, that is, when the parts have their own responsibility and the split makes the code easier to read and maintain. Do not split a small, cohesive component just to create more files.
- Apply this to every new or changed screen, layout and component, and split existing large files when they are touched.

### Skeletons

- Skeletons follow the same composite pattern. Every `components/` folder that needs loading states has a `skeleton/` subfolder holding them, one skeleton per file, named `<name>-skeleton.tsx` and exporting `<Name>Skeleton`.
- Each visual piece has its own skeleton (button, input, icon button, text line, goal chip, goal row, history item), and a larger skeleton (a list, a page section, a whole screen) only composes the pieces it needs instead of drawing its own blocks.
- Placement follows the component rule: a skeleton used by one feature lives in `src/features/<feature>/components/skeleton/`; a skeleton used by more than one feature or by a layout lives in `src/components/skeleton/`.
- The base block is the `Skeleton` primitive in `src/ui/skeleton.tsx`; skeleton pieces are built on it and never repeat its styles.
- A skeleton reproduces the size and spacing of the real component so nothing shifts when the content arrives. Fixed text that does not depend on data, such as titles and field labels, is rendered as real text, not as a skeleton block.

## Data, loading and errors

- Every request sends the `X-Timezone` header with the browser timezone.
- Skeletons stand in for data only, in the shape of the final content (chips, history rows, goal rows). No spinner or "Carregando..." for a whole page.
- No artificial delays (`setTimeout`/sleep) to pad loading states.
- API errors are handled by their `code`, mapped to the pt-BR messages in `src/lib/errors.ts`. Validation errors use the `fields` of the `422` to mark the right input.

## Tests

Tests live **outside `src`**, in `apps/web/test`, and mirror the `src` folders: the test of `src/<path>/<name>.ts` is `test/<path>/<name>.test.ts`. They run with `bun test` (`bun run test` here, or `bun run test:web` from the root) and in the CI of every pull request.

```
test/
├── setup/
│   ├── preload.ts            Fixes TZ=America/Sao_Paulo and VITE_API_URL=/api. Loaded by bunfig.toml
│   ├── week-fixture.ts       buildGoal / buildHistoryItem / buildWeek: response objects with overridable fields
│   └── fetch-mock.ts         mockFetch, jsonResponse and restoreFetchAfterEach for the API client
├── api/                      client.test.ts
├── lib/                      Shared pure helpers (dates, errors, week-cache, …)
└── features/<feature>/lib/   Pure helpers of each feature
```

### Rules

- Every pure function (a file in `lib/`, a feature `lib/` or a helper with no React, no DOM and no side effects) has unit tests. A new pure function, or a change in one, comes with its tests in the same change, in the mirrored path.
- The API client (`src/api/client.ts`) is tested with `mockFetch`, never with real requests.
- Pages, components and hooks are not unit tested; keep their logic in pure functions so it can be tested.
- One `describe` per function, one `it("should ...")` per behavior, written as arrange → act → assert.
- Build data with the fixtures in `test/setup/` and override only the fields the test is about.
- Use fixed dates (`"2026-11-26"`, `new Date("2026-11-26T12:00:00Z")`), never the current date. The preload fixes the timezone, so "Hoje", "Ontem" and times are the same on every machine.
- Error assertions check `code` and `status`, never the message text. Expected pt-BR UI text (such as `"22 a 28 de novembro"`) is compared exactly.
- No non-null assertions (`!`) in tests: build the values the test needs instead.
- Test descriptions are in English. No comments in tests.
