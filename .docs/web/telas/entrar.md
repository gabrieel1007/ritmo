# Entrar

Tela de login. É a porta de entrada do app para quem já tem conta.

## Conteúdo

1. Logo "ritmo".
2. Título **"Entrar"** (`display`).
3. Descrição: "Que bom te ver de novo. Continue de onde parou na sua semana."
4. Botão com borda **"Continuar com Google"** (ícone do Google).
5. Divisor "ou com e-mail".
6. Campo **E-mail** — placeholder `voce@email.com`.
7. Campo **Senha** — placeholder "Sua senha", com botão de olho (mostrar/ocultar).
8. Link **"Esqueci minha senha"** alinhado à direita → [Esqueceu a senha](esqueci-senha.md).
9. Botão primário **"Entrar"** (largura total).
10. Rodapé: "Ainda não tem conta? **Criar conta**" → [Criar conta](criar-conta.md).

## Estados

| Estado | Comportamento |
| --- | --- |
| Padrão | Campos vazios com placeholder |
| Carregando | Botão vira "Entrando…" com spinner, mesmo tamanho; campos travados |
| Credenciais erradas | Alerta de erro abaixo do Google: "E-mail ou senha incorretos. Confira e tente de novo." + borda vermelha na senha |
| Sessão expirada | Alerta informativo no topo: "Sua sessão expirou. Entre de novo para continuar." |
| Conta só com Google | "Essa conta foi criada com o Google. Use "Continuar com Google" para entrar." |
| Google cancelado | Informativo: "O login com Google foi cancelado. Tente de novo ou entre com e-mail." |
| Google falhou | Erro: "Não deu pra entrar com o Google agora. Tente de novo em instantes." |
| Sem conexão | Erro: "Sem conexão. Confira a internet e tente de novo." |
| E-mail inválido | Validado ao enviar: "Digite um e-mail válido, como nome@email.com". Some ao voltar a mexer no campo |

## Layout

- **Desktop:** coluna central de ~400px, centralizada na tela.
- **Mobile:** coluna única com margens de 20px, conteúdo a partir do topo.
