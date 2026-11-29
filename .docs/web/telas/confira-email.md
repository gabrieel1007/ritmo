# Confira seu e-mail

Confirmação de que o link de troca de senha foi enviado.

## Conteúdo

1. Ícone de envelope em círculo (`primary-soft`).
2. Título **"Confira seu e-mail"**.
3. Texto: "Se existir uma conta com **{e-mail}**, você vai receber um link em alguns minutos. Ele vale por 1 hora."
4. Botão secundário **"Reenviar link"**.
5. Ajuda: "Não chegou? Olhe a caixa de spam ou promoções."
6. Rodapé: "Lembrou a senha? **Voltar para entrar**".

## Estados

| Estado | Comportamento |
| --- | --- |
| Reenviar · aguardando | Botão desabilitado com contagem: "Reenviar em 0:45". Libera depois de **60s** |
| Reenviar · carregando | "Enviando…" |

## Observação

O texto **não confirma** se o e-mail tem conta ("Se existir uma conta…") — por segurança.
