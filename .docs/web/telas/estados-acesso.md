# Estados do acesso

Prancha do Figma "Acesso · estados de partes da tela" — vale para Entrar, Criar conta e recuperação de senha.

| Estado | Onde | Visual | Mensagem |
| --- | --- | --- | --- |
| Entrar · carregando | Entrar | Botão primário com spinner, mesmo tamanho; campos travados | "Entrando…" |
| Criar conta · carregando | Criar conta | Botão primário com spinner | "Criando conta…" |
| Enviar link · carregando | Esqueceu a senha | Botão primário com spinner | "Enviando…" |
| Reenviar link · aguardando | Confira seu e-mail | Botão desabilitado com contagem; libera em 60s | "Reenviar em 0:45" |
| Google · cancelado | Entrar / Criar conta | Alerta **informativo** (não é erro) | "O login com Google foi cancelado. Tente de novo ou entre com e-mail." |
| Google · falhou | Entrar / Criar conta | Alerta de **erro** | "Não deu pra entrar com o Google agora. Tente de novo em instantes." |
| Conta criada com Google | Entrar | Alerta informativo | "Essa conta foi criada com o Google. Use "Continuar com Google" para entrar." |
| Sessão expirada | Topo do Entrar | Alerta informativo | "Sua sessão expirou. Entre de novo para continuar." |
| Sem conexão ao enviar | Qualquer formulário | Alerta de erro | "Sem conexão. Confira a internet e tente de novo." |
| E-mail inválido | Campos de e-mail | Borda + texto em `danger`, validado **ao enviar** e apagado ao voltar a mexer no campo | "Digite um e-mail válido, como nome@email.com" |
| Senha curta | Criar conta | Borda + texto em `danger` | "A senha precisa ter pelo menos 8 caracteres." |
| E-mail já cadastrado | Criar conta | Borda + texto em `danger`, com link para Entrar | "Já existe uma conta com esse e-mail. Quer entrar?" |
| Senhas diferentes | Nova senha | Borda + texto em `danger` | "As senhas não são iguais." |
