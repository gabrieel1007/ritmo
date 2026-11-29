# Cadastrar meta

Drawer (desktop) / bottom sheet (mobile) aberto por "Cadastrar meta" ou "Cadastrar primeira meta". A tela de fundo fica escurecida.

## Conteúdo

1. Título **"Cadastrar meta"** + botão fechar (`x`).
2. Descrição: "Uma atividade que te faz bem e quantas vezes por semana você quer fazer."
3. Campo **"Qual a atividade?"** — placeholder "Meditar, nadar, ler…". Recebe foco ao abrir.
4. Stepper **"Quantas vezes por semana?"** — `[−] 3 x na semana [+]`, valor inicial **3**.
5. Ajuda abaixo do stepper:
   - 1 → "Uma vez já conta."
   - 2 a 6 → "De 1 a 7 vezes por semana."
   - 7 → "Todos os dias da semana."
6. Rodapé: **"Cancelar"** (secundário) e **"Salvar"** (primário).

## Estados

| Estado | Imagem | Comportamento |
| --- | --- | --- |
| Vazio | 35 | Campo em foco; **Salvar desabilitado** |
| Preenchido | 36 | Salvar habilitado; nome longo corta com "…" no campo |
| Nome vazio | 37 | "Dê um nome para a meta." (borda vermelha) |
| Nome repetido | 38 | "Você já tem a meta "Meditar". Use outro nome." |
| Vezes fora do limite | 39 | "Escolha de 1 a 7 vezes." (borda vermelha no stepper) |
| Salvando | 40 | Botão "Salvando…" com spinner |
| Erro ao salvar | 41 | Alerta de erro acima dos botões: "Não deu pra salvar a meta. Confira a conexão e tente de novo." O botão vira **"Tentar de novo"** |
| Mobile com teclado | 45 | O bottom sheet sobe junto com o teclado do sistema; botão `−` desabilitado no valor 1 |

## Depois de salvar

Fecha o drawer, a meta aparece como chip `+ Nome 0/N` em [Sua semana](semana.md) e aparece o toast "Meta cadastrada: 3x por semana · Desfazer".

## Fechar sem salvar

"Cancelar", botão `x` ou clique fora (overlay) fecham o drawer sem salvar.
