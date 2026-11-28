# Ritmo

**Ritmo** é um app para planejar e acompanhar metas semanais. Você escolhe atividades que te fazem bem e quantas vezes por semana quer fazer cada uma ("meditar 5 vezes", "nadar 2 vezes"), marca cada vez que faz e acompanha o progresso até a semana fechar.

## Funcionalidades

- Cadastro e login com e-mail e senha, e recuperação de senha por e-mail.
- Cadastrar, editar e excluir metas de 1 a 7 vezes por semana.
- Marcar uma meta como feita (uma vez por dia, até o limite da semana) e desfazer.
- Progresso da semana de domingo a sábado, no fuso horário da pessoa, com o histórico da semana.

## Status do projeto

| App                    | Status                                                                                         |
| ---------------------- | ---------------------------------------------------------------------------------------------- |
| [`apps/api`](apps/api) | ✅ Pronta: autenticação, metas, marcações, semana, documentação da API, testes e imagem Docker |
| [`apps/web`](apps/web) | 🚧 Começando: só a configuração do projeto; as telas ainda não foram feitas                    |

## Monorepo

O repositório usa [Bun workspaces](https://bun.sh/docs/install/workspaces). Cada app tem o seu próprio `README.md` com os detalhes para rodar.

| Workspace              | O que é            | Stack                                             |
| ---------------------- | ------------------ | ------------------------------------------------- |
| [`apps/api`](apps/api) | Backend (API REST) | Bun, Elysia, Zod, Drizzle ORM, PostgreSQL, Docker |
| [`apps/web`](apps/web) | Frontend           | React, Vite, Tailwind CSS, Bun                    |

```
ritmo/
├── apps/
│   ├── api/          Backend: veja apps/api/README.md
│   └── web/          Frontend: veja apps/web/README.md
├── AGENTS.md         Regras comuns a todos os apps (código, documentação, commits)
├── package.json      Workspaces e scripts da raiz
└── bun.lock          Lockfile de todos os workspaces
```

## Início rápido

Requisitos: [Git](https://git-scm.com), [Bun](https://bun.sh) 1.3+ e [Docker](https://docs.docker.com/get-docker/) com Docker Compose.

```bash
git clone https://github.com/gabrieel1007/ritmo.git
cd ritmo
bun install
```

### API

```bash
cd apps/api
cp .env.example .env
docker compose up -d postgres
bun run db:migrate
bun run db:seed   # opcional: usuário steve@email.com / Senha@123 com os dados do Figma
bun dev
```

A API roda em `http://localhost:3333` e a documentação interativa em `http://localhost:3333/openapi`.

O passo a passo completo (incluindo como rodar tudo no Docker, todas as variáveis de ambiente e solução de problemas) está em **[apps/api/README.md](apps/api/README.md)**.

### Web

```bash
bun run ritmo:web
```

O front roda em `http://localhost:5173`. Veja [apps/web/README.md](apps/web/README.md).

## Scripts da raiz

Rode na raiz do repositório.

| Comando           | O que faz                                                                   |
| ----------------- | --------------------------------------------------------------------------- |
| `bun install`     | Instala as dependências de todos os apps                                    |
| `bun run ritmo:api` | Sobe a API em modo watch (precisa do Postgres rodando e do `apps/api/.env`) |
| `bun run ritmo:web` | Sobe o front                                                                |

## Convenções

- Código e nomes em inglês; textos para o usuário e READMEs em pt-BR.
- Sem comentários no código.
- [Conventional Commits](https://www.conventionalcommits.org/), com até 80 caracteres por linha.
- A suíte de testes da API precisa passar antes de todo commit.

As regras completas estão no [`AGENTS.md`](AGENTS.md) e no `AGENTS.md` de cada app.
