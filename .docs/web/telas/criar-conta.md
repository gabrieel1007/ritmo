# Criar conta

Cadastro de nova pessoa usuária.

## Conteúdo

1. Logo "ritmo".
2. Título **"Criar conta"**.
3. Descrição: "Leva menos de um minuto. Depois é só cadastrar a primeira meta."
4. Botão com borda **"Continuar com Google"**.
5. Divisor "ou com e-mail".
6. Campo **Nome** — placeholder "Como podemos te chamar?".
7. Campo **E-mail** — placeholder `voce@email.com`.
8. Campo **Senha** — placeholder "Crie uma senha", botão de olho, ajuda "Mínimo de 8 caracteres.".
9. Botão primário **"Criar conta"**.
10. Rodapé: "Já tem conta? **Entrar**" → [Entrar](entrar.md).

## Estados

| Estado | Comportamento |
| --- | --- |
| Carregando | Botão "Criando conta…" com spinner; campos travados |
| Senha curta | "A senha precisa ter pelo menos 8 caracteres." (borda vermelha) |
| E-mail inválido | "Digite um e-mail válido, como nome@email.com" (ao enviar; some ao voltar a mexer no campo) |
| E-mail já cadastrado | "Já existe uma conta com esse e-mail. Quer entrar?" — a mensagem leva para [Entrar](entrar.md) |
| Erros do Google / sem conexão | Iguais aos da tela [Entrar](entrar.md) |

## Depois do cadastro

Vai direto para [Primeira meta](primeira-meta.md).
