# Critérios de aceite — Ritmo

Formato: **Dado** (contexto) · **Quando** (ação) · **Então** (resultado). As referências `RN-xx` apontam para [regras-de-negocio.md](regras-de-negocio.md) e as telas para [telas/](web/telas/README.md).

---

## 1. Entrar — [telas/entrar.md](web/telas/entrar.md)

- **CA-01** — Dado um e-mail e senha corretos, quando clico em "Entrar", então vejo "Entrando…" com os campos travados e depois vou para "Sua semana".
- **CA-02** — Dado um e-mail ou senha errados, quando clico em "Entrar", então vejo "E-mail ou senha incorretos. Confira e tente de novo." e continuo na tela, com o e-mail preenchido.
- **CA-03** — Dado um e-mail mal formatado, quando envio o formulário, então vejo "Digite um e-mail válido, como nome@email.com". Sair do campo não mostra a mensagem, e ela some assim que volto a mexer no e-mail (TO-04).
- **CA-04** — Dada uma conta criada com Google, quando tento entrar com senha, então vejo a orientação para usar "Continuar com Google".
- **CA-05** — Quando clico em "Continuar com Google" e completo o login, então vou para "Sua semana" (ou "Primeira meta", se for conta nova).
- **CA-06** — Quando fecho a janela do Google, então vejo um aviso **informativo** (não de erro): "O login com Google foi cancelado…".
- **CA-07** — Dada a sessão expirada, quando abro o app, então vou para "Entrar" com o aviso "Sua sessão expirou. Entre de novo para continuar."
- **CA-08** — Dado que estou sem internet, quando envio o formulário, então vejo "Sem conexão. Confira a internet e tente de novo."
- **CA-09** — Quando clico no olho do campo senha, então a senha alterna entre visível e oculta.

## 2. Criar conta — [telas/criar-conta.md](web/telas/criar-conta.md)

- **CA-10** — Dado nome, e-mail válido e senha com 8+ caracteres, quando clico em "Criar conta", então vejo "Criando conta…" e depois a tela "Primeira meta".
- **CA-11** — Dada uma senha com menos de 8 caracteres, quando envio, então vejo "A senha precisa ter pelo menos 8 caracteres." e a conta não é criada.
- **CA-12** — Dado um e-mail que já tem conta, quando envio, então vejo "Já existe uma conta com esse e-mail. Quer entrar?" com link para "Entrar".
- **CA-13** — Quando clico em "Entrar" no rodapé, então vou para a tela "Entrar".

## 3. Recuperar senha — [esqueci-senha](web/telas/esqueci-senha.md) · [confira-email](web/telas/confira-email.md) · [nova-senha](web/telas/nova-senha.md) · [link-expirado](web/telas/link-expirado.md)

- **CA-14** — Quando informo um e-mail e clico em "Enviar link", então vou para "Confira seu e-mail" mostrando esse e-mail — **com ou sem conta cadastrada** (a resposta é a mesma).
- **CA-15** — Dada uma conta existente, quando peço o link, então recebo um e-mail com um link que vale por 1 hora.
- **CA-16** — Logo depois de enviar, o botão "Reenviar link" fica desabilitado com contagem ("Reenviar em 0:45") e libera após 60s.
- **CA-17** — Dado um link válido, quando abro, então vejo "Crie uma nova senha" com o e-mail da conta.
- **CA-18** — Dadas duas senhas diferentes, quando salvo, então vejo "As senhas não são iguais." e nada é alterado.
- **CA-19** — Dadas duas senhas iguais com 8+ caracteres, quando clico em "Salvar nova senha", então a senha muda e consigo entrar com ela.
- **CA-20** — Dado um link com mais de 1 hora (ou substituído por um mais novo), quando abro, então vejo "Esse link expirou" com o botão "Pedir novo link".
- **CA-21** — Quando clico em "Voltar para entrar", então vou para "Entrar".

## 4. Primeira meta — [telas/primeira-meta.md](web/telas/primeira-meta.md)

- **CA-22** — Dado que não tenho metas, quando entro no app, então vejo "Sua semana começa aqui" e o botão "Cadastrar primeira meta".
- **CA-23** — Quando cadastro a primeira meta, então vou para "Sua semana" com a meta em 0/N.

## 5. Sua semana — [telas/semana.md](web/telas/semana.md)

- **CA-24** — Quando abro a tela, então vejo o intervalo da semana atual de **domingo a sábado** (ex.: "22 a 28 de novembro").
- **CA-25** — Então vejo a barra de progresso com "Você completou X de Y vezes nesta semana." e a porcentagem arredondada (ex.: 19 de 32 → 59%).
- **CA-26** — Então vejo um chip por meta com "nome feito/frequência".
- **CA-27** — Dado que nenhuma meta foi feita na semana, então o histórico mostra "Você ainda não completou nenhuma meta nesta semana…" e a barra fica em 0%.
- **CA-28** — Então o histórico mostra as marcações agrupadas por dia ("Hoje", "Ontem", dia da semana), do mais recente para o mais antigo, com a hora em 24h.
- **CA-29** — Enquanto os dados carregam, vejo o skeleton e o botão "Cadastrar meta" fica desabilitado.
- **CA-30** — Dado um erro ao carregar, então vejo "Não deu pra carregar sua semana" e o botão "Tentar de novo", que recarrega os dados.
- **CA-31** — Dado que todas as metas foram concluídas, então vejo 100% e o aviso "Semana fechada" com a data em que a próxima semana começa.
- **CA-32** — Dado que vira o domingo, quando abro o app, então vejo a nova semana com todas as metas zeradas.

## 6. Marcar e desfazer — [telas/estados-semana.md](web/telas/estados-semana.md)

- **CA-33** — Dada uma meta não marcada hoje e não concluída, quando toco no chip, então a contagem soma +1 **na hora**, o item aparece em "Hoje" com a hora atual e vejo o toast ""Meditar" concluída · 4 de 5" com "Desfazer" por 6s.
- **CA-34** — Dada uma meta já marcada hoje, quando toco no chip, então nada acontece (sem clique até meia-noite).
- **CA-35** — Dada uma meta que chega à frequência (ex.: 5/5), então o chip vira "concluído" (fundo cinza `fill-1`, com o ✓ e a contagem em lime), não aceita mais toques e o toast diz "fechada nesta semana".
- **CA-36** — Quando clico em "Desfazer" no toast ou no histórico, então a marcação sai do histórico e a contagem diminui 1.
- **CA-37** — Dado que desfiz uma marcação **de hoje**, então o chip volta a aceitar toque hoje.
- **CA-38** — Dado um erro ao marcar, então a contagem volta ao valor anterior e vejo "Não deu pra marcar "Meditar". Tente de novo." com "Tentar de novo".
- **CA-39** — Dado um erro ao desfazer, então o item continua no histórico, a contagem não muda e vejo "Não deu pra desfazer".
- **CA-40** — Dada uma meta já concluída em outro aparelho, quando toco no chip, então a tela atualiza, o chip vira concluído e vejo "Você já completou "Meditar" 5x nesta semana." com "Entendi".
- **CA-41** — Dado um nome longo, então o chip corta em 200px com "…" e o nome completo aparece só no hover do chip. No histórico, o nome também é cortado com "…".

## 7. Cadastrar meta — [telas/cadastrar-meta.md](web/telas/cadastrar-meta.md)

- **CA-42** — Quando clico em "Cadastrar meta", então abre o drawer (desktop) ou bottom sheet (mobile) com o campo de nome em foco e a frequência em 3.
- **CA-43** — Dado o nome vazio, então o botão "Salvar" fica desabilitado; se o campo for apagado, vejo "Dê um nome para a meta.".
- **CA-44** — Quando uso o stepper, então o valor fica entre 1 e 7: "−" desabilitado em 1 e "+" desabilitado em 7.
- **CA-45** — Então o texto de ajuda muda: 1 → "Uma vez já conta.", 7 → "Todos os dias da semana.", outros → "De 1 a 7 vezes por semana.".
- **CA-46** — Dado um valor fora de 1–7 digitado, então vejo "Escolha de 1 a 7 vezes." e não consigo salvar.
- **CA-47** — Dado um nome igual ao de outra meta minha, quando salvo, então vejo "Você já tem a meta "Meditar". Use outro nome.".
- **CA-48** — Dados válidos, quando clico em "Salvar", então vejo "Salvando…", o drawer fecha, a meta aparece como chip 0/N e vejo o toast "Meta cadastrada: 3x por semana" com "Desfazer".
- **CA-49** — Quando clico em "Desfazer" no toast de meta cadastrada, então a meta é removida.
- **CA-50** — Dado um erro ao salvar, então vejo "Não deu pra salvar a meta. Confira a conexão e tente de novo." e o botão vira "Tentar de novo", mantendo o que digitei.
- **CA-51** — Quando clico em "Cancelar", no "x" ou fora do drawer, então ele fecha sem salvar.

## 8. Gerenciar metas — [telas/gerenciar-metas.md](web/telas/gerenciar-metas.md)

- **CA-52** — Quando clico em "Gerenciar metas", então vejo "Suas metas" com o resumo "N metas, X vezes por semana no total." e a lista de metas.
- **CA-53** — Então cada linha mostra o nome, "feito de frequência vezes nesta semana" (ou "· semana fechada") e os botões editar e excluir.
- **CA-54** — Quando clico em "Voltar pra semana" (ou na seta no mobile), então volto para "Sua semana".
- **CA-55** — Enquanto carrega, vejo "Carregando suas metas…" e o skeleton.

## 9. Editar meta — [telas/editar-meta.md](web/telas/editar-meta.md)

- **CA-56** — Quando clico no lápis, então abre "Editar meta" com nome e frequência atuais.
- **CA-57** — Quando salvo um novo nome/frequência válidos, então vejo "Salvando…" e a lista e os chips mostram os novos valores, **mantendo as marcações da semana**.
- **CA-58** — Dado um nome igual ao de outra meta, então vejo "Você já tem a meta "Nadar". Use outro nome." e não salva.
- **CA-59** — Dada uma frequência menor ou igual ao que já marquei na semana, então vejo o aviso "Você já marcou 3 vezes nesta semana. Com 2, a meta fica fechada até domingo." e, ao salvar, a meta fica concluída.

## 10. Excluir meta — [telas/excluir-meta.md](web/telas/excluir-meta.md)

- **CA-60** — Quando clico na lixeira, então vejo "Excluir "Meditar"?" dizendo quantas vezes marcadas nesta semana também vão sair do histórico.
- **CA-61** — Quando clico em "Cancelar", então nada muda.
- **CA-62** — Quando clico em "Excluir meta", então vejo "Excluindo…", a meta some da lista, o resumo atualiza, as marcações dela somem do histórico e vejo o toast ""Meditar" foi excluída".
- **CA-63** — Dado um erro ao excluir, então a meta continua na lista e vejo "Não deu pra excluir "Meditar"…" com "Tentar de novo".

## 11. Sem conexão

- **CA-64** — Dado que a internet cai com "Sua semana" aberta, então vejo o banner "Você está sem conexão. Mostrando o que foi salvo às HH:MM…" com os últimos dados salvos. Recarregar a página sem internet não mostra os dados (TO-14).
- **CA-65** — Sem internet, os chips não concluídos, o "Desfazer" e o "Cadastrar meta" ficam desabilitados.
- **CA-66** — Sem internet em "Suas metas", os botões editar e excluir ficam desabilitados, com o aviso correspondente.
- **CA-67** — Quando a conexão volta, então os controles voltam a funcionar e os dados são atualizados.

## 12. Layout, acessibilidade e movimento — [web/layout.md](web/layout.md)

- **CA-68** — A partir de 1024px, as telas logadas usam duas colunas. A partir de 768px, os formulários de meta abrem em drawer lateral de 400px; entre 768 e 1023px, a tela continua com uma coluna.
- **CA-69** — No mobile (390px), a tela usa uma coluna com margens de 20px, o "Cadastrar meta" fica fixo no rodapé e drawer/modal viram bottom sheet.
- **CA-70** — Navegando por teclado, todo elemento interativo mostra o anel de foco lime; com mouse, o anel não aparece.
- **CA-71** — Botões carregando mantêm exatamente o mesmo tamanho.
- **CA-72** — Com "reduzir movimento" ativado no sistema, não há animações.
- **CA-73** — Todas as cores, tamanhos e espaçamentos usam os tokens de [web/layout.md](web/layout.md).
