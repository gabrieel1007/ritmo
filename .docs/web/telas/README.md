# Telas — Ritmo

Índice das telas do Figma (desktop 1440×900 e mobile 390×844).

## Acesso (deslogado)

| Tela | Arquivo | Imagens |
| --- | --- | --- |
| Entrar | [entrar.md](entrar.md) | 01, 02 · mobile 09, 10 |
| Criar conta | [criar-conta.md](criar-conta.md) | 03 · mobile 11 |
| Esqueceu a senha | [esqueci-senha.md](esqueci-senha.md) | 04 · mobile 12 |
| Confira seu e-mail | [confira-email.md](confira-email.md) | 05 · mobile 13 |
| Crie uma nova senha | [nova-senha.md](nova-senha.md) | 06 · mobile 14 |
| Esse link expirou | [link-expirado.md](link-expirado.md) | 07 · mobile 15 |
| Estados do acesso | [estados-acesso.md](estados-acesso.md) | 08 |

## App (logado)

| Tela | Arquivo | Imagens |
| --- | --- | --- |
| Primeira meta (vazio) | [primeira-meta.md](primeira-meta.md) | 17 · mobile 26 |
| Sua semana | [semana.md](semana.md) | 16, 18–24 · mobile 27–34 |
| Estados da semana | [estados-semana.md](estados-semana.md) | 25 |
| Cadastrar meta | [cadastrar-meta.md](cadastrar-meta.md) | 35–41 · mobile 42–45 |
| Suas metas (gerenciar) | [gerenciar-metas.md](gerenciar-metas.md) | 46, 51, 52 · mobile 53, 58, 59 |
| Excluir meta | [excluir-meta.md](excluir-meta.md) | 47–50 · mobile 54–57 |
| Editar meta | [editar-meta.md](editar-meta.md) | 60–63 · mobile 64–67 |

## Fluxo de navegação

```
Entrar ──► Sua semana (ou Primeira meta, se não houver metas)
  │  ├─► Criar conta ──► Primeira meta
  │  └─► Esqueceu a senha ──► Confira seu e-mail ──(link no e-mail)──► Crie uma nova senha ──► Entrar
  │                                                    └─(link > 1h)──► Esse link expirou
Sua semana
  ├─► Cadastrar meta (drawer / bottom sheet)
  └─► Gerenciar metas ──► Editar meta (drawer) · Excluir meta (modal)
```
