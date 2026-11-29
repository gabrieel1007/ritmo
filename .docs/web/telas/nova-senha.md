# Crie uma nova senha

Aberta pelo link recebido por e-mail.

## Conteúdo

1. Logo "ritmo".
2. Título **"Crie uma nova senha"**.
3. Texto: "Para a conta {e-mail}."
4. Campo **Nova senha** — placeholder "Mínimo de 8 caracteres", botão de olho.
5. Campo **Repita a nova senha** — placeholder "Digite de novo", botão de olho.
6. Botão primário **"Salvar nova senha"**.

## Estados

| Estado | Comportamento |
| --- | --- |
| Senha curta | "A senha precisa ter pelo menos 8 caracteres." |
| Senhas diferentes | "As senhas não são iguais." (no segundo campo) |
| Carregando | "Salvando…" |
| Link vencido | Vai para [Esse link expirou](link-expirado.md) |

## Depois de salvar

Volta para [Entrar](entrar.md), com o alerta de sucesso "Senha alterada. Entre com a nova senha." (ver TO-01).
