# Ritmo — Web

Frontend do Ritmo em **React** + **Vite** + **Tailwind CSS**, rodando com **Bun**.

## Scripts

```bash
bun dev       # servidor de desenvolvimento
bun run build # build de produção
bun preview   # pré-visualiza o build
```

O Tailwind CSS v4 é carregado pelo plugin `@tailwindcss/vite` e importado em `src/index.css`.

## Organização do código

O código fica organizado por feature (`src/features/auth`, `goals` e `week`), com as pastas compartilhadas ao lado (`ui`, `components`, `layouts`, `api` e `lib`).

As telas seguem o padrão de composição:

- a página só monta a tela a partir de componentes pequenos, cada um com uma responsabilidade;
- a lógica (mutações, atualizações otimistas e toasts) fica em hooks, e as transformações de dados ficam em funções puras em `lib/`;
- os skeletons de carregamento ficam em pastas `skeleton/` e são montados a partir de peças menores (texto, botão, input e linha). As peças usadas por mais de uma feature ficam em `src/components/skeleton/`.

As regras completas (estrutura, nomes, componentes, dados e carregamento) estão no `AGENTS.md` desta pasta.

## Checagens

Rodar na raiz do monorepo depois de qualquer mudança:

```bash
bun run format # formata todos os workspaces
bun run check  # Biome (lint e formato) e checagem de tipos
```
