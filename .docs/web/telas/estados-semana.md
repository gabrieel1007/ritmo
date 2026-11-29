# Estados da semana

Prancha do Figma "Semana · estados de partes da tela".

## Toasts (embaixo da tela, 6s)

| Situação | Mensagem | Ação |
| --- | --- | --- |
| Marcou uma meta | ✓ ""Meditar" concluída · 4 de 5" | Desfazer |
| Fechou a meta na semana (chip vira concluído) | ✓ ""Ligar para a vó" fechada nesta semana" | Desfazer |
| Meta cadastrada (depois de Salvar no drawer) | ✓ "Meta cadastrada: 3x por semana" | Desfazer |
| Não deu pra marcar (a contagem volta ao valor anterior) | ⚠ "Não deu pra marcar "Meditar". Tente de novo." | Tentar de novo |
| Desfazer falhou (o item volta ao histórico e a contagem não muda) | ⚠ "Não deu pra desfazer. Tente de novo." | Tentar de novo |
| Já fechada em outro aparelho (a tela atualiza e o chip vira concluído) | ⚠ "Você já completou "Meditar" 5x nesta semana." | Entendi |

## Chip da meta

| Estado | Visual | Comportamento |
| --- | --- | --- |
| **Padrão** | `+ Meditar 3/5`, borda tracejada | Toque soma +1 |
| **Feita hoje** | `✓ Meditar 3/5`, borda sólida | Já marcada hoje: **sem clique até meia-noite**. Desfazer no histórico de hoje libera de novo |
| **Concluído** | `✓ Meditar 5/5`, com o `✓` e a contagem em lime, fundo `fill-1` e sem borda | Não clicável; desfazer pelo histórico |
| **Desabilitado (sem conexão)** | Esmaecido | Mostra a contagem salva; tocar não faz nada até a conexão voltar |
| **Nome longo** | `+ Ler 20 páginas do livro do cl… 1/3` | Corta em **200px** com "…"; o nome completo aparece só no hover do chip (no histórico, o nome também é cortado) |

## Item do histórico

| Versão | Regra |
| --- | --- |
| Desktop | "Você completou **Ler 20 páginas do li…** às 12:30 · Desfazer" — nome corta em **170px** |
| Mobile | "**Ler 20 páginas do livro do clube…** 12:30 · Desfazer" — nome ocupa o espaço livre e corta com "…" |
