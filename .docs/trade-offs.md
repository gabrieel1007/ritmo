# Trade-offs — Ritmo

Decisões em que havia mais de um caminho possível, com o motivo da escolha. Cada decisão fica no arquivo do app onde a escolha foi feita:

- [`api/trade-offs.md`](api/trade-offs.md): decisões da API.
- [`web/trade-offs.md`](web/trade-offs.md): decisões do web.

A numeração é única no projeto: uma decisão nova pega o próximo número, seja da API ou do web, e é listada aqui.

| #     | Decisão | App | Data |
| ----- | ------- | --- | ---- |
| TO-01 | Depois de salvar a nova senha, voltar para "Entrar" | [Web](web/trade-offs.md) | 27/11/2026 |
| TO-02 | "Cadastrar meta" desabilitado sem conexão nas duas telas | [Web](web/trade-offs.md) | 28/11/2026 |
| TO-03 | Registrar no log só as requisições que não deram certo | [API](api/trade-offs.md) | 28/11/2026 |
| TO-04 | Validar os campos ao enviar, não ao sair do campo | [Web](web/trade-offs.md) | 28/11/2026 |
| TO-05 | Recuperar senha nunca diz se o e-mail tem conta | [API](api/trade-offs.md) | 28/11/2026 |
| TO-06 | Front montado por composição, com componentes pequenos | [Web](web/trade-offs.md) | 28/11/2026 |
| TO-07 | Classes juntadas com `join`, sem `clsx` nem `tailwind-merge` | [Web](web/trade-offs.md) | 28/11/2026 |
| TO-08 | Páginas carregadas por rota e bibliotecas em arquivos separados | [Web](web/trade-offs.md) | 29/11/2026 |
| TO-09 | Excluir de verdade, com `on delete cascade` | [API](api/trade-offs.md) | 29/11/2026 |
| TO-10 | Fuso horário vindo do navegador e guardado no usuário | [API](api/trade-offs.md) | 29/11/2026 |
| TO-11 | IDs em UUID v7 gerados na API | [API](api/trade-offs.md) | 29/11/2026 |
| TO-12 | Autenticação feita na mão, sem biblioteca | [API](api/trade-offs.md) | 29/11/2026 |
| TO-13 | "Esqueci a senha" também funciona para conta criada com o Google | [API](api/trade-offs.md) | 29/11/2026 |
| TO-14 | Dados sem conexão só enquanto o app está aberto | [Web](web/trade-offs.md) | 29/11/2026 |
