# Excluir meta

Confirmação aberta pela lixeira em [Suas metas](gerenciar-metas.md).

## Conteúdo

- **Desktop:** modal centralizado. **Mobile:** bottom sheet.
- Título: **"Excluir "Meditar"?"**
- Texto: "As **3** vezes que você marcou nesta semana também saem do histórico. Não dá pra desfazer."
- Botões: **"Cancelar"** (secundário) e **"Excluir meta"** (destrutivo, vermelho).
  - Mobile: empilhados — "Excluir meta" em cima, "Cancelar" embaixo.

## Estados

| Estado | Imagem | Comportamento |
| --- | --- | --- |
| Confirmação | 47 | Fundo escurecido |
| Excluindo | 48 | "Excluindo…" com spinner; "Cancelar" desabilitado |
| Excluída | 49 | Modal fecha, meta some da lista, resumo atualiza ("7 metas, 27 vezes por semana no total.") e toast ✓ ""Meditar" foi excluída" (sem Desfazer) |
| Erro | 50 | Toast de erro: "Não deu pra excluir "Meditar". Confira a conexão." + **Tentar de novo**; a meta continua na lista |
