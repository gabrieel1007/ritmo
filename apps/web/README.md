# Ritmo — Web

Frontend do Ritmo em **React** + **Vite** + **Tailwind CSS**, rodando com **Bun**. Usa TanStack Query para os dados da API, React Router para as rotas e Base UI para os componentes acessíveis.

## Como rodar

**Requisitos:** [Bun](https://bun.sh) 1.3+ e a API rodando em `http://localhost:3333` (veja o [README da API](../api/README.md)).

Os comandos abaixo são rodados em `apps/web`. Para rodar a API e o web juntos a partir da raiz, veja o [README da raiz](../../README.md).

```bash
bun install
cp .env.example .env
bun dev
```

Abra `http://localhost:5173`. Os valores do `.env.example` já funcionam para rodar localmente.

No `bun dev`, o Vite encaminha as chamadas `/api` para a API (`API_PROXY_TARGET`). Assim o front e a API ficam na mesma origem, e o cookie de sessão funciona como em produção.

## Scripts

| Comando                | O que faz                                                    |
| ---------------------- | ------------------------------------------------------------ |
| `bun dev`              | Servidor de desenvolvimento, com o proxy `/api`              |
| `bun run build`        | Checagem de tipos e build de produção (`dist/`)              |
| `bun preview`          | Pré-visualiza o build. **Não tem o proxy `/api`**            |
| `bun run build:server` | Gera o servidor de produção (`dist-server/server.js`)        |
| `bun start`            | Roda o servidor de produção (depois do `build` e do `build:server`) |
| `bun run typecheck`    | Só a checagem de tipos                                       |
| `bun run test`         | Testes unitários (`bun test`)                                |

## Variáveis de ambiente

| Variável           | Usada por                           | Padrão                  | O que é                                                                 |
| ------------------ | ----------------------------------- | ----------------------- | ----------------------------------------------------------------------- |
| `VITE_API_URL`     | Navegador (gravada no build)        | `/api`                  | Endereço que o navegador chama. Uma URL completa ou um caminho com `/`  |
| `API_PROXY_TARGET` | `bun dev`                           | `http://localhost:3333` | Para onde o Vite encaminha o `/api`. Não é usada no build               |
| `API_URL`          | Servidor de produção                | —                       | **Obrigatória** no servidor de produção. Para onde ele encaminha o `/api` |
| `PORT`             | Servidor de produção                | `8080`                  | Porta do servidor                                                       |
| `STATIC_DIR`       | Servidor de produção                | `./dist`                | Pasta com os arquivos do build                                          |

Todas são validadas com Zod. Um valor inválido de `API_PROXY_TARGET` ou do servidor de produção para o processo com a lista dos campos; um `VITE_API_URL` inválido lança um erro ao carregar o app, que não abre (o erro aparece no console do navegador).

## Produção

Em produção, o web roda no **servidor de produção** (`server/`): um servidor Bun que entrega os arquivos do build, encaminha `/api` para a API (`API_URL`) e responde `/health`. Os arquivos com hash em `/assets/` vão com cache longo; o resto, sem cache.

As páginas são carregadas por rota, e as bibliotecas ficam nos arquivos `react`, `forms` e `vendor`, que o navegador reaproveita do cache entre deploys.

### Imagem Docker

A imagem é buildada a partir da **raiz do repositório**, porque usa o `bun.lock` do monorepo e o pacote `@ritmo/schemas`:

```bash
docker build -f apps/web/Dockerfile -t ritmo-web:local .
```

O `VITE_API_URL` entra no build como argumento (`--build-arg VITE_API_URL=...`), com `/api` como padrão.

Para rodar localmente, também a partir da raiz, com a API em `http://localhost:3333`:

```bash
docker run --rm -p 8080:8080 \
  --add-host=host.docker.internal:host-gateway \
  -e API_URL=http://host.docker.internal:3333 \
  ritmo-web:local
```

Abra `http://localhost:8080`. Dentro do container, `localhost` é o próprio container, por isso a API é acessada por `host.docker.internal`. A imagem roda com o usuário `bun` (sem root), expõe a porta `8080` e tem healthcheck em `/health`.

## Organização do código

O código fica organizado por feature (`src/features/auth`, `goals` e `week`), com as pastas compartilhadas ao lado (`ui`, `components`, `layouts`, `api` e `lib`).

As telas seguem o padrão de composição:

- a página só monta a tela a partir de componentes pequenos, cada um com uma responsabilidade;
- a lógica (mutações, atualizações otimistas e toasts) fica em hooks, e as transformações de dados ficam em funções puras em `lib/`;
- os skeletons de carregamento ficam em pastas `skeleton/` e são montados a partir de peças menores (texto, botão, input e linha). As peças usadas por mais de uma feature ficam em `src/components/skeleton/`.

O Tailwind CSS v4 é carregado pelo plugin `@tailwindcss/vite` e importado em `src/index.css`, onde ficam os tokens do tema.

As regras completas (estrutura, nomes, componentes, dados e carregamento) estão no [`AGENTS.md`](AGENTS.md) desta pasta.

## Testes

Os testes ficam em `test/`, fora do `src/`, repetindo as pastas do código: o teste de `src/lib/dates.ts` é `test/lib/dates.test.ts`. Cobrem as funções puras (datas, resumo da semana, atualização otimista, histórico, mensagens de erro e contagem do reenvio) e o cliente da API, com o `fetch` simulado. Não precisam da API nem do banco.

```bash
bun run test
```

O preload (`test/setup/preload.ts`) fixa o fuso em `America/Sao_Paulo`, para "Hoje", "Ontem" e as horas darem o mesmo resultado em qualquer máquina. Os testes também rodam no CI de todo pull request.

## Checagens

Rodar na raiz do monorepo depois de qualquer mudança:

```bash
bun run format # formata todos os workspaces
bun run check  # Biome (lint e formato) e checagem de tipos
```
