# Ritmo

**Ritmo** é um app para planejar e acompanhar metas semanais. A pessoa escolhe atividades que fazem bem e quantas vezes por semana quer fazer cada uma ("meditar 5 vezes", "nadar 2 vezes"), marca cada vez que faz e acompanha o progresso até a semana fechar.

## 🚀 Acesse o app no ar

|                           | Link                                                         | O que tem                                                                                     |
| ------------------------- | ------------------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| 🌐 **Aplicação**          | **[ritmodev.tech](https://ritmodev.tech)**                   | O app completo, com o envio de e-mail (recuperação de senha) e o login com Google funcionando |
| 📚 **API (documentação)** | **[api.ritmodev.tech/docs](https://api.ritmodev.tech/docs)** | Todos os endpoints, com exemplos, para ver e testar direto no navegador                       |

## O que o app faz

- Criar conta e entrar com e-mail e senha ou com o Google, e recuperar a senha por e-mail.
- Cadastrar, editar e excluir metas de 1 a 7 vezes por semana.
- Marcar uma meta como feita (uma vez por dia) e desfazer.
- Ver o progresso e o histórico da semana, de domingo a sábado, no fuso horário da pessoa.

## Decisões principais

- **Autenticação feita na mão**, sem biblioteca: senha com argon2id, sessão no banco com o token guardado só como hash e login com Google por OAuth com PKCE ([TO-12](.docs/api/trade-offs.md)).
- **Recuperar senha não revela se o e-mail tem conta**, e no login um e-mail sem conta e uma senha errada dão a mesma resposta, no mesmo tempo ([TO-05](.docs/api/trade-offs.md)).
- **Regras garantidas pelo banco**: uma marcação por meta por dia e nome de meta único sem diferenciar maiúsculas, com índices únicos. Excluir uma meta apaga as marcações dela ([TO-09](.docs/api/trade-offs.md)).
- **A semana no fuso da pessoa**: o navegador envia o fuso, e o servidor calcula "hoje" e a semana de domingo a sábado ([TO-10](.docs/api/trade-offs.md)).
- **Marcar e desfazer aparecem na hora** (atualização otimista) e voltam ao valor anterior se a API falhar ([arquitetura do web](.docs/web/arquitetura.md)).
- **Contrato compartilhado**: a API e o web validam com os mesmos schemas Zod do `packages/schemas`, então as regras e as mensagens são as mesmas nos dois lados.

As outras decisões, com as alternativas descartadas e o custo de cada uma, estão no [índice de trade-offs](.docs/trade-offs.md).

## Estrutura

Monorepo com [Bun workspaces](https://bun.sh/docs/install/workspaces). A API e o web têm o seu próprio `README.md` com os detalhes.

| Pasta                                  | O que é                                                                                    | Stack                                     |
| -------------------------------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------- |
| [`apps/api`](apps/api)                 | API REST: autenticação, metas, marcações e semana. Documentação interativa em `/docs`.     | Bun, Elysia, Drizzle ORM, PostgreSQL      |
| [`apps/web`](apps/web)                 | Front: as telas do app, organizadas por feature (`auth`, `goals` e `week`).                | React, Vite, Tailwind CSS, TanStack Query |
| [`packages/schemas`](packages/schemas) | Contrato compartilhado entre API e web: validações, códigos de erro e tipos das respostas. | Zod                                       |

Na raiz ficam:

- `AGENTS.md`: regras comuns a todos os apps (código, documentação e commits). Cada app tem o seu.
- `biome.json`: lint e formatação de todo o monorepo.
- `.github/workflows/`: CI dos pull requests (checagens e testes do web para a `homolog`; checagens e testes do web e da API para a `main`).

## Como rodar

Requisitos: [Git](https://git-scm.com), [Bun](https://bun.sh) 1.3+ e [Docker](https://docs.docker.com/get-docker/) com Docker Compose. As portas `5432` (Postgres), `3333` (API), `5173` (web), `1025` e `8025` (Mailpit) precisam estar livres.

**0. Clone o projeto**

```bash
git clone https://github.com/gabrieel1007/ritmo2.git
```

```bash
cd ritmo2
```

Todos os comandos abaixo são rodados na **raiz do projeto**.

**1. Instale as dependências**

```bash
bun install
```

**2. Suba os serviços da API (Postgres e Mailpit)**

```bash
docker compose -f apps/api/compose.yml up -d --wait postgres mailpit
```

O `--wait` faz o comando esperar o Postgres ficar pronto. Na primeira vez, ele leva alguns segundos para criar o banco.

**3. Crie os arquivos de variáveis de ambiente**

```bash
cp apps/api/.env.example apps/api/.env
```

```bash
cp apps/web/.env.example apps/web/.env
```

Os valores do exemplo já funcionam para rodar localmente. Usamos `cp` em vez de `mv` para o `.env.example` continuar no repositório.

**4. Crie as tabelas no banco**

```bash
bun --filter api db:migrate
```

Opcional, para ter dados de exemplo (usuário `steve@email.com`, senha `Senha@123`):

```bash
bun --filter api db:seed
```

**5. Suba a API**

```bash
bun run ritmo:api
```

A API roda em `http://localhost:3333`.

**6. Em outro terminal, também na raiz, suba o web**

```bash
bun run ritmo:web
```

Abra `http://localhost:5173`.

**E-mails em desenvolvimento**

Os e-mails do app (como o link de recuperação de senha) chegam no Mailpit, em `http://localhost:8025` (usuário `admin`, senha `admin`). Para isso, preencha no `apps/api/.env`:

```
SMTP_HOST=localhost
SMTP_PORT=1025
SMTP_USER=admin
SMTP_PASSWORD=admin
```

Com o `SMTP_HOST` vazio, como vem no `.env.example`, o link só aparece no terminal da API.

**Login com Google em desenvolvimento**

O botão "Continuar com Google" só funciona com as três variáveis `GOOGLE_` preenchidas no `apps/api/.env`, com as credenciais de um cliente OAuth do Google Cloud. Sem elas, como vem no `.env.example`, o botão leva para "Não deu pra entrar com o Google agora", e o resto do app funciona normalmente. Veja o [README da API](apps/api/README.md).

Para mais detalhes, incluindo como buildar e rodar as imagens Docker, veja o README de cada app: [API](apps/api/README.md) e [web](apps/web/README.md).

## Documentação

Para se aprofundar em um tema, veja o [`.docs/`](.docs/README.md): regras de negócio, critérios de aceite, casos de uso, arquitetura e banco da API, arquitetura, design system e telas do web, e as decisões técnicas (trade-offs).

## Checagens

```bash
bun run format
```

```bash
bun run check
```

```bash
bun run test
```

O `check` roda o Biome (lint e formato) e a checagem de tipos de todos os workspaces. O `test` roda os testes da API e do web juntos. Para rodar só um deles:

| Comando            | O que roda                                                                                                  |
| ------------------ | ----------------------------------------------------------------------------------------------------------- |
| `bun run test`     | Testes da API e do web                                                                                      |
| `bun run test:api` | Só os da API. Precisam do Postgres rodando (`docker compose -f apps/api/compose.yml up -d --wait postgres`) |
| `bun run test:web` | Só os do web. Não precisam de nada rodando                                                                  |
