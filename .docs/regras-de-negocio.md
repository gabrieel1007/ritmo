# Regras de negócio — Ritmo

O Ritmo é um app para **calcular e acompanhar metas semanais**: a pessoa define atividades que quer fazer algumas vezes por semana e marca cada vez que faz.

Fonte: Figma "Ritmo — Metas semanais". Itens marcados com **(inferido)** não estão no Figma; foram deduzidos das telas e implementados assim.

---

## 1. Conta e acesso

| #     | Regra                                                                                                                     |
| ----- | ------------------------------------------------------------------------------------------------------------------------- |
| RN-01 | Dá para entrar com **e-mail e senha** ou com **Google**.                                                                  |
| RN-02 | O cadastro por e-mail pede **nome**, **e-mail** e **senha**.                                                              |
| RN-03 | A senha tem **no mínimo 8 caracteres**.                                                                                   |
| RN-04 | O e-mail precisa ter formato válido (ex.: `nome@email.com`). A validação acontece **ao enviar** o formulário, e o erro some **assim que a pessoa volta a mexer no campo** (ver TO-04). |
| RN-05 | Um e-mail só pode ter **uma conta**. Tentar cadastrar um e-mail já usado sugere ir para "Entrar".                         |
| RN-06 | Erro de login não diz qual campo está errado: "E-mail ou senha incorretos".                                               |
| RN-07 | Conta criada com Google **não tem senha**. Tentar entrar com senha mostra a orientação de usar "Continuar com Google". Se a pessoa usar "Esqueci a senha", ela cria uma senha e passa a entrar **dos dois jeitos** (ver TO-13). |
| RN-08 | Cancelar a janela do Google **não é erro** — é uma informação.                                                            |
| RN-09 | Quando a sessão expira, a pessoa volta para "Entrar" com o aviso "Sua sessão expirou".                                    |
| RN-10 | O nome da pessoa gera o **avatar com as iniciais** (ex.: Mariana Albuquerque → "MA"). **(inferido)**                      |

## 2. Recuperação de senha

| #     | Regra                                                                                                                              |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------- |
| RN-11 | O pedido de recuperação é feito pelo e-mail. A resposta é **sempre a mesma**, exista ou não a conta ("Se existir uma conta com…"). |
| RN-12 | O link de troca de senha **vale por 1 hora**.                                                                                      |
| RN-13 | Ao pedir um novo link, **só o mais recente vale**. **(inferido** de "use o mais recente que chegar"**)**                           |
| RN-14 | "Reenviar link" só fica disponível **60 segundos** depois do último envio.                                                         |
| RN-15 | A nova senha segue a RN-03 e precisa ser **digitada duas vezes iguais**.                                                           |

## 3. Semana

| #     | Regra                                                                                                                 |
| ----- | --------------------------------------------------------------------------------------------------------------------- |
| RN-16 | A semana vai de **domingo a sábado** (ex.: "22 a 28 de novembro"; "a próxima semana começa domingo, 29 de novembro"). |
| RN-17 | Toda semana **começa zerada**: as metas continuam, as contagens voltam a 0. **(inferido)**                            |
| RN-18 | O app mostra **só a semana atual**. **(inferido** — não há navegação entre semanas no Figma**)**                      |
| RN-19 | O "dia" (para "feita hoje" e o histórico) usa o **fuso horário da pessoa** e vira à **meia-noite**. **(inferido)**    |

## 4. Metas

| #     | Regra                                                                                                                                           |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| RN-20 | Uma meta tem **nome** e **quantas vezes por semana** (frequência).                                                                              |
| RN-21 | O nome é **obrigatório**.                                                                                                                       |
| RN-22 | O nome é **único** entre as metas da pessoa ("Você já tem a meta "Meditar"") — sem diferenciar maiúsculas/minúsculas. **(inferido)**            |
| RN-23 | A frequência vai de **1 a 7** vezes por semana. O padrão ao cadastrar é **3**.                                                                  |
| RN-24 | Ao **editar**, dá para mudar nome e frequência. **O que já foi marcado na semana continua contando.**                                           |
| RN-25 | Se a nova frequência for **menor ou igual** ao que já foi marcado na semana, a meta fica **fechada até domingo** (o app avisa antes de salvar). |
| RN-26 | **Excluir** uma meta também apaga **as marcações dela na semana** (somem do histórico e da contagem). **Não dá para desfazer.**                 |
| RN-27 | Cadastrar uma meta mostra um toast com **Desfazer** (que remove a meta recém-criada).                                                           |

## 5. Marcar uma meta

| #     | Regra                                                                                                                                               |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| RN-28 | Tocar no chip de uma meta registra **+1 vez** com a **data e hora** do momento.                                                                     |
| RN-29 | Cada meta pode ser marcada **no máximo 1 vez por dia**. Depois de marcada, o chip fica "feito hoje" e sem clique **até meia-noite**.                |
| RN-30 | Quando a contagem chega à frequência (ex.: 5/5), a meta fica **concluída na semana** e o chip não aceita mais toques.                               |
| RN-31 | Marcar mostra um toast por **6 segundos**: ""Meditar" concluída · 4 de 5" com **Desfazer**. Se fechou a meta: ""Meditar" fechada nesta semana".     |
| RN-32 | A marcação aparece **na hora** (atualização otimista). Se o servidor falhar, a contagem **volta ao valor anterior** e aparece "Não deu pra marcar". |
| RN-33 | Se a meta já foi fechada em **outro aparelho**, a tela atualiza e mostra "Você já completou "Meditar" 5x nesta semana".                             |

## 6. Desfazer

| #     | Regra                                                                                |
| ----- | ------------------------------------------------------------------------------------ |
| RN-34 | Qualquer marcação da **semana atual** pode ser desfeita pelo histórico ("Desfazer"). |
| RN-35 | Desfazer remove a marcação: a contagem diminui 1 e o item sai do histórico.          |
| RN-36 | Desfazer uma marcação **de hoje** libera o chip para ser marcado de novo hoje.       |
| RN-37 | Desfazer uma meta concluída a reabre (ex.: 5/5 → 4/5). **(inferido)**                |
| RN-38 | Se desfazer falhar, o item volta ao histórico e a contagem não muda.                 |

## 7. Progresso

| #     | Regra                                                                                                                            |
| ----- | -------------------------------------------------------------------------------------------------------------------------------- |
| RN-39 | **Total planejado** = soma das frequências de todas as metas (ex.: 8 metas → 32 vezes).                                          |
| RN-40 | **Total feito** = soma das marcações da semana, contando **no máximo a frequência** de cada meta. **(inferido** — ver RN-25**)** |
| RN-41 | **Porcentagem** = feito ÷ planejado × 100, **arredondada** para inteiro (19/32 → 59%; 30/59 → 51%).                              |
| RN-42 | Com 100%, a semana fica **"Semana fechada"**, com mensagem de parabéns e a data de início da próxima semana.                     |

## 8. Histórico ("Sua semana")

| #     | Regra                                                                                                                          |
| ----- | ------------------------------------------------------------------------------------------------------------------------------ |
| RN-43 | Lista todas as marcações da semana atual, **agrupadas por dia**, do mais recente para o mais antigo.                           |
| RN-44 | Os dias aparecem como "Hoje (26 de novembro)", "Ontem (25 de novembro)" e, depois, o dia da semana ("Terça (24 de novembro)"). |
| RN-45 | Dentro do dia, a ordem é da hora mais recente para a mais antiga. Hora no formato **24h** ("21:40").                           |
| RN-46 | Sem marcações na semana, aparece a mensagem convidando a tocar numa meta.                                                      |

## 9. Gerenciar metas

| #     | Regra                                                                                             |
| ----- | ------------------------------------------------------------------------------------------------- |
| RN-47 | Mostra o resumo "**N metas, X vezes por semana no total**".                                       |
| RN-48 | Cada meta mostra "feito de frequência vezes nesta semana" ou "· semana fechada" quando concluída. |

## 10. Sem conexão

| #     | Regra                                                                                                                                  |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------- |
| RN-49 | Sem internet, o app mostra **os últimos dados salvos** com o horário ("Mostrando o que foi salvo às 10:31"), enquanto o app **continua aberto**. Recarregar a página sem internet não mostra os dados (ver TO-14). |
| RN-50 | Sem internet, **não dá para marcar, desfazer, cadastrar, editar nem excluir** — os controles ficam desabilitados até a conexão voltar. |
| RN-51 | Se a semana não carregar, as metas **continuam salvas**; a pessoa pode "Tentar de novo".                                               |

## 11. Textos

| #     | Regra                                                                          |
| ----- | ------------------------------------------------------------------------------ |
| RN-52 | Toda a interface é em **pt-BR**, tratando a pessoa por **"você"**.             |
| RN-53 | Mensagens de erro dizem **o que fazer** ("Confira a conexão e tente de novo"). |
| RN-54 | Nomes longos são **cortados com "…"** na tela, mas **salvos completos**.       |
