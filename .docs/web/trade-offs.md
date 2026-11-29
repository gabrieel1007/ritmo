# Trade-offs — Web

Decisões em que havia mais de um caminho possível, com o motivo da escolha. Cada item diz o que foi escolhido, o que ficou de fora e o que mudar se a decisão for revista.

A numeração é única no projeto: o índice de todas as decisões está em [`../trade-offs.md`](../trade-offs.md).

---

## TO-01 · Depois de salvar a nova senha, voltar para "Entrar"

**Data:** 27/11/2026 · **Telas:** [nova-senha](telas/nova-senha.md), [entrar](telas/entrar.md) · **Critério:** CA-19

**Contexto.** A tela "Crie uma nova senha" dizia "Volta para Entrar (ou entra direto — a definir)".

**Escolha.** Depois de salvar, a pessoa vai para `/entrar` e vê um alerta de sucesso no topo: **"Senha alterada. Entre com a nova senha."** Ela entra de novo com a senha que acabou de criar.

**Alternativa descartada.** Entrar direto, já logada, depois de trocar a senha.

**Por quê.**

- A API já funciona assim: `POST /auth/password/reset` devolve `204` sem criar sessão. Não é preciso mudar o backend.
- Quem pediu o link pode não ser quem está com o e-mail aberto. Pedir a senha de novo confirma que a pessoa sabe a senha nova.
- A troca de senha encerra as sessões abertas da conta; entrar de novo deixa claro que começou uma sessão nova.
- Digitar a senha logo depois de criá-la ajuda a pessoa a lembrar dela.

**Custo.** Um passo a mais para quem trocou a senha.

**Observação.** O texto "Senha alterada. Entre com a nova senha." não está no Figma; foi escrito seguindo o tom de voz de `layout.md` §7.

**Se mudar de ideia.** A API passaria a criar a sessão em `POST /auth/password/reset` (cookie `ritmo_session`, como no login) e a tela "Nova senha" iria para `/` em vez de `/entrar`.

---

## TO-02 · "Cadastrar meta" desabilitado sem conexão nas duas telas

**Data:** 28/11/2026 · **Telas:** [semana](telas/semana.md), [gerenciar-metas](telas/gerenciar-metas.md) · **Critérios:** CA-65, CA-66 · **Regra:** RN-50

**Contexto.** O Figma está desalinhado entre as duas telas sem conexão. Em `24.png` (Sua semana), o botão "Cadastrar meta" aparece **habilitado**. Em `52.png` (Suas metas), o mesmo botão aparece **desabilitado**. A especificação diz que ele fica desabilitado sem conexão (CA-65, RN-50 e `telas/semana.md`).

**Escolha.** Sem conexão, o "Cadastrar meta" fica **desabilitado nas duas telas**: no cabeçalho, no botão fixo do mobile e em "Cadastrar primeira meta". Segue `52.png` e a especificação; `24.png` é tratada como descuido do design.

**Alternativa descartada.** Deixar o botão habilitado em "Sua semana", como em `24.png`.

**Por quê.**

- Sem internet, a meta não tem como ser salva: não há como fazer a ação.
- RN-50 diz que sem internet não dá para cadastrar, e CA-65 cita o "Cadastrar meta" entre os controles desabilitados.
- O mesmo botão, na mesma situação, deve se comportar igual nas duas telas.
- Habilitar o botão levaria a pessoa a preencher o formulário para só então descobrir que não dá para salvar.

**Custo.** A tela `24.png` não bate com a implementação nesse botão.

**Se mudar de ideia.** Habilitar o botão sem conexão exigiria guardar a meta no navegador e enviá-la quando a conexão voltar (fila de ações), o que hoje está fora do escopo, e mudar RN-50 e CA-65.

---

## TO-04 · Validar os campos ao enviar, não ao sair do campo

**Data:** 28/11/2026 · **Telas:** [entrar](telas/entrar.md), [criar-conta](telas/criar-conta.md), [esqueci-senha](telas/esqueci-senha.md), [nova-senha](telas/nova-senha.md), cadastrar e editar meta · **Critério:** CA-03

**Contexto.** A especificação pedia validar o e-mail **ao sair do campo** (CA-03, `telas/entrar.md`, `telas/criar-conta.md`, `telas/estados-acesso.md`). Na prática, só passar pelo campo (clicar e sair) já marcava erro, antes de a pessoa terminar o que estava fazendo.

**Escolha.** Os formulários validam **ao enviar**, e o erro de um campo some **assim que a pessoa volta a mexer nele**. Ele só aparece de novo no próximo envio. Vale para entrar, criar conta, recuperar senha, nova senha e o formulário de meta (react-hook-form com `mode: "onSubmit"` e `reValidateMode: "onSubmit"`, e o hook `useClearErrorOnChange`, que apaga o erro do campo alterado).

**Exceção.** No formulário de meta, apagar o nome mostra "Dê um nome para a meta." na hora (CA-43). Com o nome vazio, o "Salvar" fica desabilitado, então a mensagem nunca apareceria ao enviar, e a pessoa veria o botão cinza sem explicação (`src/lib/use-goal-form.ts`).

**Alternativa descartada.** Validar ao sair do campo (`mode: "onTouched"`), como na especificação.

**Por quê.**

- Sair do campo não é um erro: a pessoa pode estar só navegando pelo formulário ou indo copiar o e-mail.
- Erro antes da hora assusta e parece que a pessoa fez algo errado.
- Apagar o erro ao mexer no campo mostra que a correção foi notada, sem marcar erro de novo a cada letra.

**Custo.** A pessoa só descobre um e-mail mal formatado ao enviar. Depois de mexer no campo, só fica sabendo se corrigiu certo no próximo envio. O CA-03, a RN-04 e as telas foram reescritos para esse comportamento.

**Se mudar de ideia.** Trocar `mode: "onSubmit"` por `mode: "onTouched"` nos cinco formulários e tirar o `useClearErrorOnChange`. Para validar enquanto digita depois do primeiro envio, trocar `reValidateMode` para `"onChange"`.

---

## TO-06 · Front montado por composição, com componentes pequenos

**Data:** 28/11/2026 · **Onde:** todo o `apps/web` (páginas, layouts, componentes e skeletons) · **Regra:** `apps/web/AGENTS.md` → _Composition_ e _Skeletons_

**Contexto.** Algumas telas cresceram e concentram tudo em um arquivo: a `week.page.tsx` tem 355 linhas, com as mutações, a atualização otimista, os toasts, os estados (vazio, erro, sem conexão) e as duas colunas juntos. O layout do app, os formulários de login e cadastro e os drawers de meta estão no mesmo caminho.

**Escolha.** Usar o padrão de composição em todo o front:

- A página só monta a tela: lê a rota, posiciona as seções e passa dados e callbacks.
- Componentes com mais de uma responsabilidade são divididos em partes menores, e um componente pai junta essas partes.
- Mutações, efeitos e toasts vão para `hooks/`. As transformações puras vão para `lib/`.
- Cada estado da tela vira um componente próprio.
- Os skeletons seguem a mesma ideia: peças pequenas (botão, input, texto, chip, linha) em pastas `skeleton/`, e os maiores só montam essas peças. As peças usadas por mais de uma feature ficam em `src/components/skeleton/`.
- Dividir só quando for possível e necessário, nunca para criar arquivos à toa.

**Alternativa descartada.** Manter um componente grande por tela, com toda a lógica e todos os estados juntos.

**Por quê.**

- Arquivos menores, com uma responsabilidade cada, são mais fáceis de ler, revisar e mudar sem quebrar outra parte.
- A lógica fora dos componentes (hooks e funções puras) pode ser testada com `bun test`, sem renderizar a tela.
- As peças de skeleton reaproveitadas mantêm o carregamento igual ao componente real em todas as telas e evitam repetir blocos.
- É um teste técnico: a organização do código também é avaliada.

**Custo.** Mais arquivos e mais imports para seguir uma tela de ponta a ponta. Exige critério para não dividir demais componentes pequenos e coesos.

**Situação.** Aplicada em todo o web. As regras estão no `apps/web/AGENTS.md`, os skeletons foram divididos em peças, e as páginas e os componentes grandes (como a `week.page.tsx`, os formulários de acesso e os drawers de meta) foram divididos em partes, hooks e funções de `lib/`.

**Se mudar de ideia.** Juntar de volta as partes no componente pai. Os hooks e as funções de `lib/` podem continuar separados, porque não dependem da forma das telas.

---

## TO-07 · Classes juntadas com `join`, sem `clsx` nem `tailwind-merge`

**Data:** 28/11/2026 · **Onde:** todo o `apps/web` (hoje 9 arquivos usam o padrão) · **Exemplo:** `src/components/app-header.tsx`

**Contexto.** Os componentes montam o `className` com classes condicionais. O mais comum em projetos com Tailwind é um helper `cn`, que junta o `clsx` (classes condicionais) e o `tailwind-merge` (resolve conflitos, como `px-4` e `px-2`, deixando a última).

**Escolha.** Juntar as classes com um array e `.join(" ")`, com as classes fixas primeiro e as condicionais depois, sem nenhuma biblioteca.

**Alternativas descartadas.**

- **`cn` com `clsx` e `tailwind-merge`:** o `tailwind-merge` analisa cada classe para achar conflitos. É o mais caro por chamada (microssegundos na primeira vez, depois usa um cache das últimas combinações) e soma cerca de 7 kB (gzip) ao bundle. Também precisaria de configuração para os tokens do tema (`text-title`, `text-small` e `text-caption` são tamanhos de fonte; `text-text` é cor), senão apagaria uma das classes.
- **Só `clsx`:** quase o mesmo custo do `join` (~0,3 kB), mas acrescenta uma dependência sem ganho de desempenho.

**Por quê.**

- Desempenho: juntar strings é a forma mais barata. Não tem análise de classes, cache nem código extra no bundle.
- Nenhuma dependência e nenhuma configuração para manter junto com o `@theme`.

**Custo.**

- Mais verboso: condição sem alternativa vira `cond ? "x" : ""`.
- Conflitos de classes não são resolvidos: se um componente recebe de fora uma classe do mesmo tipo de uma que já tem (ex.: `h-5` e `h-6` no `Skeleton`), as duas ficam na string e vale a ordem do CSS gerado. Por isso, classes vindas de fora não devem repetir o tipo das classes fixas do componente.
- No tamanho atual do app (algumas dezenas de componentes por tela), a diferença de desempenho para o `cn` é pequena: uma fração de milissegundo por render.

**Se mudar de ideia.** Instalar `clsx` e `tailwind-merge` v3, criar `src/lib/cn.ts` com `extendTailwindMerge` registrando os tamanhos de fonte do `@theme` (`display`, `title`, `title-sm`, `body`, `small`, `caption`) e trocar os `[...].join(" ")` por `cn(...)`.

---

## TO-08 · Páginas carregadas por rota e bibliotecas em arquivos separados

**Data:** 29/11/2026 · **Onde:** `apps/web/src/app.tsx`, `layouts/access-layout.tsx`, `layouts/app-layout.tsx` e `apps/web/vite.config.ts`

**Contexto.** O build gerava um único arquivo JavaScript de 744 kB (237 kB com gzip), e o Vite avisava que ele passava de 500 kB. Quem abria só a tela de Entrar baixava o app inteiro: todas as páginas e todas as bibliotecas.

**Escolha.**

- Cada página é carregada com `lazy` do React só quando a rota é aberta, e os layouts envolvem o `Outlet` com `Suspense` (sem fallback visual, porque o layout continua na tela).
- As bibliotecas ficam em três arquivos próprios, configurados no `vite.config.ts`: `react` (React, React DOM e React Router), `forms` (Zod e react-hook-form) e `vendor` (o resto).

**Resultado.** O núcleo do app caiu para 29 kB, cada página fica entre 1 e 14 kB, e o maior arquivo (`react`) tem 315 kB. O aviso do build sumiu.

**Alternativas descartadas.**

- **Só aumentar o limite do aviso** (`chunkSizeWarningLimit`): esconde o aviso sem mudar nada para quem usa o app.
- **Só dividir as páginas:** o arquivo principal caiu só de 744 para 705 kB, porque quase todo o peso vem das bibliotecas, e o aviso continuava.
- **`lazy` das rotas do React Router** (em vez do `lazy` do React): segura a navegação até o arquivo chegar, mas pede um `HydrateFallback` na primeira carga. Para um app deste tamanho, o `lazy` do React com `Suspense` no layout é mais simples.

**Por quê.**

- A primeira tela baixa menos código: a tela de Entrar não traz mais o código da Sua semana nem de Suas metas.
- As bibliotecas mudam pouco entre deploys; em arquivos separados, o navegador as reaproveita do cache e só baixa de novo o código do app.

**Custo.**

- Mais requisições na primeira visita (um arquivo por grupo e um por página). Com HTTP/2 no proxy, o impacto é pequeno.
- Ao abrir uma página pela primeira vez, há uma pequena espera pelo arquivo dela; o layout fica na tela enquanto isso.
- O total baixado na primeira visita é praticamente o mesmo: as bibliotecas continuam sendo necessárias. O ganho está em não baixar páginas que a pessoa não abriu e no cache entre deploys.

**Se mudar de ideia.** Voltar os imports diretos das páginas no `app.tsx`, tirar o `Suspense` dos layouts e remover o bloco `build.rolldownOptions` do `vite.config.ts`.

---

## TO-14 · Dados sem conexão só enquanto o app está aberto

**Data:** 29/11/2026 · **Onde:** `apps/web/src/app.tsx` (`QueryClient`) e `apps/web/src/api/week.ts` · **Regra:** RN-49 · **Critério:** CA-64

**Contexto.** A RN-49 pede que, sem internet, o app mostre os últimos dados salvos. Os dados ficam no cache do TanStack Query, que vive na memória da aba.

**Escolha.** Manter o cache só na memória. Se a internet cai com o app aberto, "Sua semana" continua mostrando o último resultado, com o horário em que foi buscado, e os controles que mudam dados ficam desabilitados. Recarregar a página sem internet não mostra os dados: o app nem abre, porque não há service worker.

**Alternativa descartada.** Guardar o cache no navegador (`persistQueryClient` com `localStorage` ou IndexedDB) e um service worker com os arquivos do app, para ele abrir e mostrar os dados mesmo sem internet.

**Por quê.**

- O caso mais comum, a conexão cair com o app aberto, já é atendido.
- Guardar dados da pessoa no navegador exige apagá-los ao sair e decidir até quando valem. Um dado velho mostrado como atual confunde mais do que ajuda.
- Um service worker muda como o app é atualizado: um deploy só chega para a pessoa depois que o service worker antigo é trocado, e isso é uma fonte comum de erro.
- Sem internet, o app não deixa marcar nem cadastrar, então abrir offline mostraria só uma tela para ler.

**Custo.** Quem recarrega a página ou abre o app sem internet não vê nada. O CA-64 e a RN-49 foram reescritos para deixar isso claro.

**Se mudar de ideia.** Instalar `@tanstack/query-sync-storage-persister` e `@tanstack/react-query-persist-client`, trocar o `QueryClientProvider` pelo `PersistQueryClientProvider`, limpar o armazenamento ao sair e adicionar um service worker (por exemplo com `vite-plugin-pwa`) para o app abrir sem internet.
