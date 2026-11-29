# Documentação — Ritmo

Documentação do produto e dos detalhes técnicos de cada app. Para rodar o projeto, veja o [README da raiz](../README.md).

## Produto

Valem para a API e para o web.

| Arquivo | O que tem |
| --- | --- |
| [regras-de-negocio.md](regras-de-negocio.md) | Como o app funciona: conta, semana, metas, marcações e progresso (`RN-xx`) |
| [criterios-aceite.md](criterios-aceite.md) | Como conferir cada tela, no formato Dado · Quando · Então (`CA-xx`) |
| [casos-de-uso.md](casos-de-uso.md) | O que a pessoa faz em cada tela e qual endpoint da API atende |
| [trade-offs.md](trade-offs.md) | Índice das decisões técnicas (`TO-xx`), com o link para cada uma |

## API

| Arquivo | O que tem |
| --- | --- |
| [api/arquitetura.md](api/arquitetura.md) | Módulos, camadas, autenticação, erros, logs e testes |
| [api/modelagem.md](api/modelagem.md) | Entidades, diagrama, tabelas e consultas do banco |
| [api/trade-offs.md](api/trade-offs.md) | As decisões da API |

## Web

| Arquivo | O que tem |
| --- | --- |
| [web/arquitetura.md](web/arquitetura.md) | Como uma tela é montada, dados e cache, sessão, formulários, sem conexão, produção e testes |
| [web/layout.md](web/layout.md) | O design system: cores, tipografia, espaçamentos e componentes |
| [web/telas/](web/telas/README.md) | O conteúdo, os estados e os textos de cada tela |
| [web/trade-offs.md](web/trade-offs.md) | As decisões do web |

As regras que o código segue (estrutura, nomes e padrões) ficam nos `AGENTS.md` da [raiz](../AGENTS.md), da [API](../apps/api/AGENTS.md) e do [web](../apps/web/AGENTS.md).
