# Trade-offs — API

Decisões em que havia mais de um caminho possível, com o motivo da escolha. Cada item diz o que foi escolhido, o que ficou de fora e o que mudar se a decisão for revista.

A numeração é única no projeto: o índice de todas as decisões está em [`../trade-offs.md`](../trade-offs.md).

---

## TO-03 · Registrar no log só as requisições que não deram certo

**Data:** 28/11/2026 · **Onde:** `apps/api/src/modules/shared/http/request-logger.ts`

**Contexto.** A API escreve uma linha JSON por requisição (método, caminho, status e duração). A primeira versão registrava todas, inclusive as de sucesso.

**Escolha.** Registrar só as requisições com status **fora de 200 a 299**: erros do cliente (`4xx`), erros do servidor (`5xx`) e qualquer outro status que não seja de sucesso. As de sucesso não geram linha. O `/health` e os testes também continuam fora.

**Alternativa descartada.** Registrar todas as requisições.

**Por quê.**

- O log serve para investigar problemas. As requisições de sucesso não ajudam nisso e só aumentam o volume.
- Com menos linhas, os erros aparecem sem precisar filtrar.
- Menos escrita em disco e menos custo se os logs forem enviados para um serviço externo.

**Custo.** Não dá para medir pelo log o volume total de uso, o tempo de resposta das requisições de sucesso nem reconstruir a sequência completa de ações de alguém até um erro.

**Se mudar de ideia.** Tirar a condição `isSuccess(status)` do `request-logger.ts` volta a registrar tudo. Para medir uso e desempenho em produção, o caminho melhor é um serviço de métricas, em vez de logar cada requisição.

---

## TO-05 · Recuperar senha nunca diz se o e-mail tem conta

**Data:** 28/11/2026 · **Telas:** [esqueci-senha](../web/telas/esqueci-senha.md), [confira-email](../web/telas/confira-email.md) · **Critério:** CA-14 · **Rota:** `POST /api/auth/password/forgot`

**Contexto.** Ao pedir o link para criar uma nova senha, a API poderia responder "e-mail não encontrado" quando não existe conta com aquele e-mail.

**Escolha.** A resposta é **sempre a mesma**, exista ou não uma conta com o e-mail: `202` com `resendAvailableAt`, e a tela vai para "Confira seu e-mail" com o texto "Se existir uma conta com {e-mail}, você vai receber um link…". O e-mail só é enviado quando a conta existe. Quando o servidor de e-mail falha, a resposta também é a mesma nos dois casos (`503 EMAIL_DELIVERY_FAILED`).

**Alternativa descartada.** Responder `404` ou "e-mail não encontrado" quando não há conta.

**Por quê.**

- Uma resposta diferente revelaria quais e-mails têm conta no Ritmo. Com ela, alguém mal-intencionado poderia testar uma lista de e-mails e descobrir quem usa o app (enumeração de usuários).
- Saber que o e-mail tem conta é o primeiro passo de vários ataques: tentar senhas vazadas em outros sites, mandar e-mails falsos (phishing) fingindo ser o Ritmo ou focar a força bruta em contas que existem. Não revelar diminui as chances desses ataques.
- A mesma regra vale no login: e-mail sem conta e senha errada dão o mesmo `401 INVALID_CREDENTIALS`, e a API roda a verificação de senha mesmo sem conta, para o tempo de resposta também ser parecido.

**Custo.** Quem digitar o e-mail errado (ou um e-mail sem conta) não fica sabendo na hora. A pessoa espera um e-mail que não vai chegar. O texto da tela ("Se existir uma conta…") e o aviso de olhar o spam reduzem a confusão.

**Exceção conhecida.** No cadastro, o e-mail já usado precisa ser avisado (`409 EMAIL_TAKEN`, CA-12), senão a pessoa não consegue entender por que a conta não foi criada. O limite de 10 cadastros por hora por IP reduz o uso desse aviso para descobrir contas.

**Se mudar de ideia.** O `ForgotPasswordHandler` passaria a lançar um erro quando `findUserByEmail` não encontra a conta, e a tela "Recuperar senha" mostraria a mensagem em vez de ir para "Confira seu e-mail".

---

## TO-09 · Excluir de verdade, com `on delete cascade`

**Data:** 29/11/2026 · **Onde:** `apps/api/src/modules/shared/database/schema.ts` (chaves estrangeiras de `goal_completions`, `goals`, `accounts`, `sessions` e `password_reset_tokens`) · **Regra:** RN-26

**Contexto.** Ao excluir uma meta, era preciso decidir o que fazer com ela e com as marcações dela.

**Escolha.** A exclusão é **definitiva**. `DELETE /api/goals/:goalId` apaga a linha de `goals`, e o `on delete cascade` apaga junto **todas** as marcações da meta, de todas as semanas. A mesma regra vale para o usuário: apagá-lo apaga contas de login, sessões, tokens, metas e marcações. Não existe coluna `deleted_at`.

**Alternativa descartada.** Exclusão lógica (soft delete): marcar a meta com `deleted_at` e escondê-la nas consultas.

**Por quê.**

- A RN-26 já diz que excluir não dá para desfazer, e a tela avisa isso antes de confirmar.
- Nenhuma consulta precisa lembrar de filtrar `deleted_at is null`. Esquecer o filtro em uma delas faria uma meta excluída voltar a aparecer.
- O índice único do nome (`user_id, lower(title)`) funciona sem ajuste. Com exclusão lógica, ele teria de ser parcial, senão uma meta excluída impediria criar outra com o mesmo nome.
- O banco garante a limpeza: não sobram marcações apontando para uma meta que não existe.

**Custo.**

- Não dá para recuperar uma meta excluída por engano, nem o histórico dela.
- As marcações de semanas passadas somem junto. Hoje isso não aparece em lugar nenhum, porque o app só mostra a semana atual (RN-18), mas impediria um relatório de semanas anteriores.

**Se mudar de ideia.** Adicionar `deleted_at` em `goals`, filtrar `deleted_at is null` em todas as consultas de `goals.repository.ts` e `week.repository.ts`, trocar o índice único do nome por um índice parcial (`where deleted_at is null`) e fazer o `DELETE` virar um `update`.

---

## TO-10 · Fuso horário vindo do navegador e guardado no usuário

**Data:** 29/11/2026 · **Onde:** `apps/web/src/api/client.ts` (envia o header), `apps/api/src/modules/auth/guards/auth.guard.ts` e `apps/api/src/modules/shared/helpers/calendar.ts` · **Regras:** RN-16, RN-19

**Contexto.** "Hoje", a virada da meia-noite e a semana de domingo a sábado dependem de onde a pessoa está. 23h de sábado em São Paulo já é domingo em UTC.

**Escolha.**

- O web envia o fuso do navegador no header `X-Timezone` (nome IANA, como `America/Sao_Paulo`) em toda requisição.
- A API valida o nome. Quando ele é diferente do salvo, atualiza `users.timezone`. Quando o header falta ou é inválido, usa o valor salvo. O padrão é `America/Sao_Paulo`.
- O dia da marcação (`completed_on`) é calculado **no servidor**, no fuso da pessoa, e guardado como `date`. O momento exato (`completed_at`) fica em UTC.

**Alternativas descartadas.**

- **Tudo em UTC:** a semana viraria às 21h de sábado no Brasil, e uma marcação feita às 22h cairia no dia seguinte.
- **Um fuso fixo para todos:** funciona para quem está no Brasil, mas erra para qualquer outro fuso.
- **O front calcular o dia e mandá-lo:** a pessoa poderia mandar um dia qualquer e marcar a meta no passado ou no futuro.

**Por quê.**

- A semana e o "feito hoje" ficam certos para a pessoa, onde ela estiver.
- O servidor continua sendo a fonte da verdade para o dia: o front só informa o fuso.
- Guardar o fuso no usuário mantém o cálculo certo mesmo numa requisição sem o header (por exemplo, a seed ou uma chamada pelo `/docs`).

**Custo.**

- Depende de o navegador informar o fuso certo.
- Quem viaja muda de fuso: as marcações antigas mantêm o dia em que foram feitas, mas o "hoje" e a semana passam a seguir o fuso novo. Na troca, uma marcação pode parecer estar no dia vizinho.
- Uma escrita a mais no banco sempre que o fuso muda.

**Se mudar de ideia.** Para fixar um fuso, ignorar o header no `auth.guard.ts` e usar uma constante em `getCalendarWeek`. Para usar UTC, trocar o fuso por `"UTC"` no mesmo lugar e aceitar a virada fora da meia-noite local.

---

## TO-11 · IDs em UUID v7 gerados na API

**Data:** 29/11/2026 · **Onde:** `apps/api/src/modules/shared/database/schema.ts` (`id()` com `Bun.randomUUIDv7()`)

**Contexto.** Todas as tabelas precisam de uma chave primária, e os IDs aparecem nas rotas (`/api/goals/:goalId`).

**Escolha.** Todas as tabelas usam `uuid` na versão 7, gerado na API com `Bun.randomUUIDv7()` antes do `insert`.

**Alternativas descartadas.**

- **Número sequencial** (`serial` ou `identity`): é menor e mais rápido, mas mostra quantas metas e usuários existem e deixa os IDs fáceis de adivinhar (`/api/goals/1`, `/api/goals/2`).
- **UUID v4:** é aleatório, então cada inserção cai num ponto qualquer do índice, o que o deixa mais lento e fragmentado à medida que a tabela cresce.

**Por quê.**

- O UUID v7 começa com o horário de criação: os IDs novos ficam sempre no fim do índice, como um número sequencial, e o banco insere mais rápido.
- Não revela quantos registros existem nem permite adivinhar o próximo ID. As rotas continuam conferindo o dono de cada registro.
- Gerado na API, o ID já é conhecido antes de ir para o banco, e o mesmo código serve para todas as tabelas.

**Custo.**

- Ocupa 16 bytes, contra 4 ou 8 de um número, nas tabelas e nos índices.
- As URLs e os logs ficam mais longos.
- O ID revela quando o registro foi criado.
- Como o banco não tem um `default` para o `id`, um `insert` feito direto no SQL (fora da API) precisa informar o ID.

**Se mudar de ideia.** Trocar o `id()` do `schema.ts` por `uuid("id").primaryKey().defaultRandom()` (v4, gerado no banco) ou por uma coluna `identity`, e gerar uma migration. Com número, os tipos das rotas e do `@ritmo/schemas` também mudam.

---

## TO-12 · Autenticação feita na mão, sem biblioteca

**Data:** 29/11/2026 · **Onde:** todo o módulo `apps/api/src/modules/auth` e as tabelas `accounts`, `sessions` e `password_reset_tokens`

**Contexto.** O app precisa de cadastro, login com senha e com Google, sessão, saída e recuperação de senha. Existem bibliotecas prontas para isso.

**Escolha.** Tudo é feito no próprio código:

- senha com **argon2id** (`Bun.password`);
- sessão guardada **no banco**, com um token aleatório de 32 bytes no cookie `ritmo_session` (`httpOnly`, `SameSite=Lax`, `Secure` em produção, 30 dias) e só o **hash SHA-256** do token salvo;
- link de recuperação também guardado só como hash, valendo 1 hora e invalidado quando outro é pedido;
- login com Google por **OAuth 2.0 com PKCE**, `state` e `nonce`, e conferência das informações do `id_token`;
- limite de tentativas em memória (login, cadastro e reenvio do link).

**Alternativas descartadas.** Bibliotecas de autenticação como Better Auth, Lucia ou Auth.js, ou um serviço externo (Auth0, Clerk, Supabase Auth).

**Por quê.**

- É um teste técnico: implementar a autenticação mostra o conhecimento de como ela funciona por dentro.
- Controle total do fluxo, das mensagens e do formato das respostas, que seguem o mesmo contrato do resto da API.
- Menos dependências, e as tabelas ficam do jeito que o app precisa.

**Custo.**

- A segurança é responsabilidade do projeto: hash de senha, tempo de resposta parecido com e sem conta, tokens guardados como hash, limites de tentativa e cada passo do OAuth. Um erro em qualquer um deles vira uma falha de segurança.
- A assinatura do `id_token` do Google não é conferida de novo: ele chega direto do endpoint do Google por TLS.
- Os limites de tentativa ficam na memória do processo: zeram quando a API reinicia e não são divididos entre várias instâncias.
- Falta o que as bibliotecas costumam trazer pronto, como confirmação de e-mail no cadastro, autenticação em dois fatores e outros provedores além do Google.
- Mais código e mais testes para manter.

**Se mudar de ideia.** Trocar o módulo `auth` por uma biblioteca, adaptando as tabelas `accounts`, `sessions` e `password_reset_tokens` ao formato dela. O `authGuard` continuaria entregando `user`, `session` e `calendar` às rotas, então os outros módulos não mudam.

---

## TO-13 · "Esqueci a senha" também funciona para conta criada com o Google

**Data:** 29/11/2026 · **Onde:** `apps/api/src/modules/auth/repositories/auth.repository.ts` (`resetPassword`) · **Regra:** RN-07

**Contexto.** Conta criada com o Google não tem senha (RN-07). Mesmo assim, a pessoa pode pedir "Esqueci a senha" com o e-mail dessa conta.

**Escolha.** O pedido funciona como em qualquer conta: o e-mail chega, a pessoa cria uma senha, e a API cria a conta de login `password` ligada ao mesmo usuário (`insert` com `on conflict do update`). A partir daí, ela entra com o Google **ou** com e-mail e senha.

**Alternativa descartada.** Não enviar o link para conta só do Google, ou enviar um e-mail dizendo para usar "Continuar com Google".

**Por quê.**

- Responder diferente para conta do Google revelaria que o e-mail tem conta, o que o TO-05 evita.
- A pessoa provou que é dona do e-mail ao abrir o link, a mesma prova que o Google usa para ligar uma conta com senha ao Google.
- Dá uma saída para quem perdeu o acesso à conta Google, mas ainda recebe e-mail.

**Custo.**

- A conta passa a ter dois jeitos de entrar, e a RN-07 deixa de valer para ela.
- A segurança dessa conta passa a depender também da senha, não só do Google (que pode ter autenticação em dois fatores).

**Se mudar de ideia.** No `ForgotPasswordHandler`, enviar o link só quando o usuário tem conta `password`. Para manter a resposta igual (TO-05), devolver o mesmo `202` e mandar, no lugar do link, um e-mail orientando a usar "Continuar com Google".
