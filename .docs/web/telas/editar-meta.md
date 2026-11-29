# Editar meta

Drawer (desktop) / bottom sheet (mobile) aberto pelo lápis em [Suas metas](gerenciar-metas.md).

## Conteúdo

1. Título **"Editar meta"** + botão fechar (`x`).
2. Descrição: "Mude o nome ou quantas vezes por semana. O que você já marcou continua contando."
3. Campo **"Qual a atividade?"** já preenchido com o nome atual.
4. Stepper **"Quantas vezes por semana?"** com o valor atual.
5. Rodapé: **"Cancelar"** e **"Salvar alterações"** (primário).

## Estados

| Estado | Imagem | Comportamento |
| --- | --- | --- |
| Padrão | 60 | Valores atuais carregados |
| Nome repetido | 61 | "Você já tem a meta "Nadar". Use outro nome." |
| Meta menor que o já feito | 62 | Alerta informativo: "Você já marcou **3** vezes nesta semana. Com **2**, a meta fica fechada até domingo." (dá para salvar) |
| Salvando | 63 | "Salvando…" com spinner; "Cancelar" desabilitado |

Validações do nome vazio e do limite de 1 a 7 iguais às de [Cadastrar meta](cadastrar-meta.md).
