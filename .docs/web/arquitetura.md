# Arquitetura — Web

Como o web do Ritmo funciona por dentro: de onde vêm os dados, como uma tela é montada e o que acontece quando a pessoa marca uma meta, perde a conexão ou a sessão expira. O visual está em [layout.md](layout.md), o conteúdo de cada tela em [telas/](telas/README.md) e as decisões em [trade-offs.md](trade-offs.md).

Este documento explica os fluxos. A estrutura de pastas, as regras de dependência, as rotas, os nomes e as regras de composição e de skeleton estão no [`apps/web/AGENTS.md`](../../apps/web/AGENTS.md), que é a referência e não é repetido aqui.

---

## 1. Visão geral

O web é uma SPA em React, servida por um servidor Bun próprio em produção. Ele não guarda nada de negócio: tudo vem da API, e o navegador só mantém uma cópia em cache.

| Peça | Papel |
| --- | --- |
| **React Router** | Duas famílias de rota: as de acesso (deslogado) e as do app (logado), cada uma com o seu layout |
| **TanStack Query** | O cache dos dados da API, os estados de carregamento e erro e as mutações |
| **react-hook-form + `@ritmo/schemas`** | Os formulários, validados com os mesmos schemas Zod que a API usa |
| **Base UI** | Os componentes acessíveis (drawer, diálogo, toast, tooltip), estilizados com os tokens do [layout.md](layout.md) |
| **Tailwind CSS v4** | Os estilos, com os tokens do tema em `src/index.css` |

## 2. Como uma tela é montada

Usando "Sua semana" como exemplo, as peças se encaixam assim:

```
app.tsx (rota "/", lazy)
└── AppLayout                    confere a sessão e monta o cabeçalho
    └── WeekPage                 só escolhe o estado e passa dados e callbacks
        ├── useQuery(week)       os dados
        ├── useMarkGoal          marcar, com atualização otimista e toast
        ├── useUndoCompletion    desfazer, idem
        └── um estado por vez:
            WeekSkeleton · WeekLoadError · FirstGoalEmpty · WeekBoard
            (+ WeekOfflineBanner quando está sem conexão)
```

A página não tem regra: ela lê o estado da query e da conexão e escolhe **um** componente para mostrar. A lógica de marcar e desfazer fica nos hooks, e as contas (somar o progresso e montar o estado otimista) ficam em funções puras em `lib/`, testáveis sem renderizar nada (TO-06).

## 3. Dados

**Cache por assunto.** Cada assunto tem uma chave de cache (`src/api/query-keys.ts`):

| Chave | O que guarda | Quem usa |
| --- | --- | --- |
| `me` | A pessoa logada | `AppLayout`, menu da conta |
| `week` | Tudo de "Sua semana": datas, resumo, metas e histórico | `WeekPage`, cabeçalho |
| `goals` | A lista de "Suas metas" | `GoalsPage` |
| `reset-token` | O e-mail do link de nova senha | `ResetPasswordPage` |

O `QueryClient` não tenta de novo quando uma requisição falha (`retry: false`) e não busca de novo ao voltar para a aba (`refetchOnWindowFocus: false`). Assim, um erro aparece na hora, e a pessoa decide quando "Tentar de novo".

**Mutações atualizam o cache, não buscam tudo de novo.** As respostas da API de marcar, desfazer, cadastrar e editar já trazem a meta e o resumo atualizados. O hook grava isso direto no cache com `setQueryData`, e a tela muda sem uma nova requisição. Quando a mudança afeta a outra tela (por exemplo, excluir em "Suas metas" muda "Sua semana"), o cache dela é marcado como velho (`invalidateQueries`) e é buscado de novo quando ela abrir.

**Atualização otimista (marcar e desfazer).** Marcar uma meta mostra o resultado antes de a API responder:

1. **`onMutate`:** cancela buscas da semana em andamento, guarda uma cópia do cache e grava a versão otimista, com a contagem +1 e um item provisório no histórico (id começando com `optimistic-`). O chip fica travado enquanto isso.
2. **`onSuccess`:** troca a meta e o resumo pelos da API, troca o item provisório pelo real e mostra o toast com "Desfazer".
3. **`onError`:** volta a cópia guardada. Depois, depende do código do erro:
   - `GOAL_ALREADY_COMPLETED` (fechada em outro aparelho): busca a semana de novo e mostra "Você já completou…" com "Entendi";
   - `ALREADY_DONE_TODAY` ou `GOAL_NOT_FOUND`: só busca a semana de novo, porque a tela estava desatualizada;
   - qualquer outro: mostra "Não deu pra marcar…" com "Tentar de novo".

As funções que montam o estado otimista (`withMarkedGoal` e `withRemovedCompletion`) ficam em `features/week/lib/optimistic-week.ts` e recalculam o resumo com a mesma conta da API (`summarizeGoals`).

## 4. Cliente da API e sessão

**Uma função para todas as chamadas.** O `apiRequest` (`src/api/client.ts`) é o único lugar que chama o `fetch`:

- envia o header `X-Timezone` com o fuso do navegador e, quando há corpo, o `Content-Type: application/json`;
- usa `credentials: "include"`, para o navegador mandar o cookie de sessão;
- transforma qualquer falha num `ApiError` com o `status` e o `code`, assim o resto do app só trata um tipo de erro:

| Situação | `ApiError` |
| --- | --- |
| Sem conexão, ou falha ao ler a resposta | `status 0`, `NETWORK_ERROR` |
| A API respondeu com erro no formato do contrato | O `status` e o `code` dela, com os `fields` de validação e os detalhes |
| A resposta não é JSON, ou é um erro fora do contrato (como uma página de erro de um proxy) | O `status` da resposta, `INTERNAL_ERROR` |

O texto mostrado vem do `code`, pela tabela de `src/lib/errors.ts`. O `message` da API, em inglês, nunca aparece na tela.

**A sessão fica toda com o navegador.** O web nunca vê o token: ele fica no cookie `ritmo_session`, `httpOnly`, que o JavaScript não lê e o navegador envia sozinho. Não há `localStorage` nem header `Authorization`.

- **Saber se está logado:** o `AppLayout` usa o `useSessionGuard`, que busca `/api/me`. Enquanto carrega, mostra só o cabeçalho; com `401`, manda para `/entrar`, levando o aviso "Sua sessão expirou" quando o código é `SESSION_EXPIRED`.
- **Sessão que vence com o app aberto:** o `QueryClient` (`src/app.tsx`) tem um `onError` no `QueryCache` e no `MutationCache`, que roda para toda chamada. Num `UNAUTHORIZED` ou `SESSION_EXPIRED` (`isSessionError` em `src/lib/errors.ts`), ele vai para `/entrar`, com o aviso quando a sessão expirou, e limpa o cache. Os hooks de marcar, desfazer e excluir não mostram o toast de erro nesse caso. O `401 INVALID_CREDENTIALS` do login não entra nessa regra, porque é senha errada.
- **Entrar:** a resposta do login já traz a pessoa, que é gravada no cache `me` antes de ir para `/`, sem buscar de novo.
- **Sair:** chama a API, limpa o cache e vai para `/entrar`.

**Mesma origem.** O navegador chama sempre `/api` no próprio endereço do web. No `bun dev`, o Vite encaminha para a API; em produção, o servidor do web faz isso (seção 7). Por isso não há CORS, e o cookie funciona igual nos dois.

## 5. Formulários

- Cada formulário usa o schema do `@ritmo/schemas` com o `zodResolver`. A regra e a mensagem de erro são as mesmas da API.
- A validação acontece **ao enviar** (TO-04). Depois disso, o `useClearErrorOnChange` apaga o erro de um campo assim que a pessoa mexe nele. A exceção é o nome da meta: apagá-lo mostra "Dê um nome para a meta." na hora, porque com o nome vazio o "Salvar" fica desabilitado e não dá para enviar.
- Quando a API recusa os dados (`422 VALIDATION_ERROR`), os `fields` da resposta marcam o campo certo com `setError`. Os outros erros (como e-mail já usado ou senha errada) aparecem como alerta no formulário.
- Os campos de texto têm `maxLength` com os mesmos limites do `@ritmo/schemas`, então não dá para digitar além do que a API aceita.

## 6. Sem conexão

- O estado da conexão vem do `onlineManager` do TanStack Query, lido pelo hook `useOnline`.
- Sem conexão, os botões que mudam dados ficam desabilitados: marcar, desfazer, cadastrar, editar e excluir, incluindo o "Desfazer" dos toasts (RN-50, TO-02).
- "Sua semana" continua mostrando o último resultado do cache, com o horário em que foi buscado ("Mostrando o que foi salvo às 10:31"). Esse horário é guardado quando a busca da semana termina (`getWeekFetchedAt` em `src/api/week.ts`).
- Quando a conexão volta, o TanStack Query busca de novo as telas abertas.
- O cache fica só na memória da aba. Recarregar a página sem conexão não mostra os dados.

## 7. Build e produção

**Carregamento por rota.** Cada página é um arquivo separado, baixado só quando a rota abre, e as bibliotecas ficam em três arquivos que o navegador guarda em cache entre deploys (TO-08).

**Servidor de produção** (`server/index.ts`, um `Bun.serve`):

| Pedido | O que faz |
| --- | --- |
| `/health` | Responde `ok` |
| `/api/*` | Encaminha para a API (`API_URL`), sem os headers de conexão e com o IP da pessoa em `X-Forwarded-For`. Se a API não responder, devolve `502 API_UNAVAILABLE` |
| `/assets/*` | Entrega o arquivo com cache de um ano, porque o nome muda a cada build. Um arquivo que não existe dá `404` |
| Outro arquivo do build | Entrega sem cache |
| Qualquer outra rota | Entrega o `index.html`, e o React Router escolhe a tela |

Todas as respostas levam headers de segurança (`X-Content-Type-Options`, `X-Frame-Options` e `Referrer-Policy`). O caminho do arquivo é conferido para nunca sair da pasta do build.

As variáveis do servidor e do navegador são validadas com Zod, e a imagem Docker roda esse servidor na porta 8080. Os detalhes de como rodar estão no [README do web](../../apps/web/README.md).

## 8. Testes

O web tem testes unitários com o `bun test`, em `apps/web/test/`, fora do `src`. A pasta repete a organização do código: o teste de `src/features/week/lib/optimistic-week.ts` é `test/features/week/lib/optimistic-week.test.ts`.

**O que é testado.** As partes que decidem algo sem depender da tela:

| Área | Arquivos | O que os testes garantem |
| --- | --- | --- |
| Atualização otimista | `features/week/lib/optimistic-week.ts` | Marcar soma 1, marca "feita hoje", fecha a meta na frequência e põe o item provisório no topo. Desfazer tira 1 sem passar de 0, libera o chip só se a marcação era de hoje e reabre a meta |
| Resumo da semana | `lib/week-cache.ts` | A mesma conta da API: `min(feitas, frequência)`, porcentagem arredondada (19 de 32 → 59%) e semana fechada |
| Histórico | `features/week/lib/group-history.ts` | Agrupa por dia, do mais novo para o mais antigo, e ordena as horas |
| Datas | `lib/dates.ts` | "22 a 28 de novembro", semana entre dois meses, "Hoje", "Ontem", "Terça" sem o "-feira" e hora em 24h |
| Erros | `lib/errors.ts` | A mensagem de cada código e o `isSessionError`, que não confunde senha errada com sessão expirada |
| Outros | `to-goals-list`, `format-countdown`, `confirm-email-state` | O resumo de "Suas metas", o "0:45" do reenvio e o estado da tela "Confira seu e-mail" |
| Cliente da API | `api/client.ts` | `X-Timezone`, `credentials: "include"`, corpo em JSON e cada falha virando o `ApiError` certo. O `fetch` é simulado |

**O que não é testado.** Páginas, componentes e hooks. Testá-los pediria um DOM simulado e os providers de Query, Router e Toast. Como a composição (TO-06) tira a lógica deles para funções puras, essa lógica já está coberta, e o resto é conferido nos critérios de aceite.

**Como os testes ficam estáveis.** O preload fixa o fuso em `America/Sao_Paulo`, e os testes usam datas fixas, nunca a data de hoje. As fixtures de `test/setup/` montam as respostas da API, e cada teste muda só o campo de que precisa.

Os testes rodam no CI dos pull requests para a `homolog` e a `main`. As regras de quando criar um teste estão no `apps/web/AGENTS.md`, seção _Tests_.
