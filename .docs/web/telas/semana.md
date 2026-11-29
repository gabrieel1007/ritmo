# Sua semana

Tela principal do app. Mostra o progresso da semana atual, as metas para marcar e o histórico do que já foi feito.

## Estrutura

### Cabeçalho

- Logo + intervalo da semana: **"22 a 28 de novembro"** (`display`/`title`). A semana vai de **domingo a sábado**.
- Botão primário **"+ Cadastrar meta"** (desktop) → [Cadastrar meta](cadastrar-meta.md).
- Avatar com iniciais (ex.: "MA").

### Coluna esquerda — progresso e metas

1. **Barra de progresso** com "Você completou **X** de **Y** vezes nesta semana." e a porcentagem (ex.: 59%).
2. **Chips das metas**, um por meta, com nome e contagem (ex.: "Meditar 3/5"). Clicar no chip marca a meta (+1). Estados no [Estados da semana](estados-semana.md).
3. Link **"Gerenciar metas"** → [Suas metas](gerenciar-metas.md).

### Coluna direita — "Sua semana" (histórico)

- Agrupado por dia, **do mais recente para o mais antigo**: "Hoje (26 de novembro)", "Ontem (25 de novembro)", depois o dia da semana ("Terça (24 de novembro)", "Segunda…", "Domingo…").
- Cada item: ✓ "Você completou **Beber 2 litros de água** às 21:40" + link **"Desfazer"**.
- Dentro do dia, do horário mais recente para o mais antigo.

## Variações

| Variação | Imagem | O que muda |
| --- | --- | --- |
| **Padrão** | 16 | 8 metas, 19 de 32 (59%), histórico de 5 dias |
| **Semana zerada** | 18 | Tudo em 0, barra vazia, 0%. Histórico: "Você ainda não completou nenhuma meta nesta semana. Quando fizer uma, toque nela aqui em cima." |
| **Uma meta** | 19 | Só "Meditar 1/5", 20%, um item em "Hoje" |
| **Muitas metas** | 20 | 13 metas (30 de 59, 51%) — os chips quebram em várias linhas |
| **Semana fechada** | 21 | 100% e alerta de sucesso: "**Semana fechada** — Você completou as 32 vezes que planejou. A próxima semana começa domingo, 29 de novembro." Todos os chips concluídos |
| **Carregando** | 22 | Skeleton no formato de chips e linhas do histórico |
| **Erro ao carregar** | 23 | Ícone de alerta, "**Não deu pra carregar sua semana** — Pode ser a conexão ou um problema nosso. Suas metas estão salvas." + botão "Tentar de novo" |
| **Sem conexão** | 24 | Banner: "Você está sem conexão. Mostrando o que foi salvo às 10:31. Dá pra marcar metas de novo quando a conexão voltar." Chips não concluídos ficam desabilitados |

## Mobile

- Uma coluna: cabeçalho (intervalo + avatar) → progresso → chips → "Gerenciar metas" → "Sua semana" (histórico).
- Botão **"+ Cadastrar meta" fixo no rodapé**, largura total. Desabilitado ao carregar, em erro e sem conexão.
- No histórico, o item mostra só **nome + hora + Desfazer** (sem "Você completou").
