# Layout e componentes — Ritmo

Fonte: Figma "Ritmo — Metas semanais". As cores foram conferidas nas telas exportadas do Figma.

Tema **escuro**, um único destaque **verde-lima** e fonte **Inter**. Todo valor usado nas telas vem dos tokens abaixo — nada de cor ou tamanho "solto".

---

## 1. Cores

Nomeadas pela **função**, não pela cor. Base: paleta do Tailwind (`zinc`, `lime`, `red`).

> Verde-lima só para a **ação principal**, **progresso** e **"feito"**. Texto sobre o lima é sempre escuro (`on-primary`).

### Texto

| Token | Valor | Hex | Uso |
| --- | --- | --- | --- |
| `text` | zinc/100 | `#f4f4f5` | Texto principal, títulos |
| `text-muted` | zinc/400 | `#a1a1aa` | Texto secundário, descrições |
| `text-placeholder` | zinc/500 | `#71717a` | Placeholder de campos |
| `text-disabled` | zinc/600 | `#52525b` | Texto desabilitado |
| `on-primary` | zinc/950 | `#09090b` | Texto sobre fundo `primary` |

### Fundos

| Token | Valor | Hex | Uso |
| --- | --- | --- | --- |
| `bg` | zinc/950 | `#09090b` | Fundo da página |
| `surface` | zinc/925 | `#0f0f12` | Drawer, bottom sheet, modal, campos, botão com borda, chip padrão |
| `fill-1` | zinc/900 | `#18181b` | Botão secundário, botões do stepper, chip concluído, trilho da barra, alerta informativo, skeleton |
| `fill-2` | zinc/850 | `#1f1f23`* | Toast e avatar |
| `overlay` | black/a60 | `rgb(0 0 0 / .6)` | Fundo escurecido atrás de drawer/modal |

\* `zinc/925` e `zinc/850` não existem no Tailwind padrão — são tons intermediários customizados, com o hex medido nas telas do Figma.

### Bordas e tints

| Token | Valor | Hex | Uso |
| --- | --- | --- | --- |
| `border` | zinc/800 | `#27272a` | Borda padrão de campos, chips, cards |
| `border-hover` | zinc/700 | `#3f3f46` | Borda no hover |
| `divider` | zinc/900 | `#18181b` | Linhas divisórias |
| `tint-hover-soft` | white/a4 | `rgb(255 255 255 / .04)` | Hover de itens sem borda |
| `tint-selected` | white/a8 | `rgb(255 255 255 / .08)` | Selecionado (mais forte que hover) |
| `tint-pressed` | white/a12 | `rgb(255 255 255 / .12)` | Pressionado |

### Destaque e status

| Token | Valor | Hex | Uso |
| --- | --- | --- | --- |
| `primary` | lime/400 | `#a3e635` | Ação principal, barra de progresso, ícones de "feito" |
| `primary-hover` | lime/300 | `#bef264` | Hover da ação principal |
| `primary-pressed` | lime/500 | `#84cc16` | Pressionado |
| `primary-soft` | lime/a12 | `rgb(163 230 53 / .12)` | Fundo de selecionado / "semana fechada" |
| `primary-text` | lime/300 | `#bef264` | Links e texto em destaque ("Criar conta", "Desfazer" do toast) |
| `focus` | lime/300 | `#bef264` | Anel de foco (teclado) |
| `danger` | red/400 | `#f87171` | Erro, borda de campo inválido, botão destrutivo |
| `danger-bg` | — | `#2a1011` | Fundo de alerta de erro e do ícone de erro |

---

## 2. Tipografia

Fonte **Inter**. Regras:

- O **peso nunca muda** ao selecionar um item (evita "pulo" de layout).
- Texto secundário usa `text-muted` e **nunca fica abaixo de 12px**.

| Estilo | Tamanho / linha | Peso | Exemplo |
| --- | --- | --- | --- |
| `display` | 28 / 36 | Semi Bold (600) | "05 a 12 de agosto" |
| `title` | 20 / 28 | Semi Bold (600) | "Sua semana" |
| `title-sm` | 18 / 24 | Medium (500) | "Hoje (06 de agosto)" |
| `body` | 16 / 24 | Regular (400) | "Você completou "Meditar" às 10:23" |
| `body-strong` | 16 / 24 | Medium (500) | "Meditar" |
| `small` | 14 / 20 | Regular (400) | "Você completou 8 de 15 metas nessa semana." |
| `small-strong` | 14 / 20 | Medium (500) | "Cadastrar meta" (botões) |
| `caption` | 12 / 16 | Regular (400) | "Desfazer", textos de ajuda |

---

## 3. Espaço, raio e sombra

### Espaçamento (base 4px)

| Token | px |
| --- | --- |
| `space/1` | 4 |
| `space/2` | 8 |
| `space/3` | 12 |
| `space/4` | 16 |
| `space/5` | 20 |
| `space/6` | 24 |
| `space/8` | 32 |
| `space/10` | 40 |
| `space/12` | 48 |
| `space/16` | 64 |

### Raio

| Token | px | Uso |
| --- | --- | --- |
| `radius/sm` | 6 | Elementos pequenos |
| `radius/md` | 12 | **Padrão** (botões, campos, cards) |
| `radius/xl` | 16 | Drawer, bottom sheet, modal |
| `radius/full` | 999 | Chips, avatar, botões circulares |

### Sombra

Só em elementos pequenos que **flutuam** sobre o conteúdo: toast, tooltip e menu da conta. Drawer, bottom sheet e modal **não têm sombra**: o overlay escuro já os separa do resto da tela, e uma sombra preta em volta deles fica como um halo sobre o overlay.

| Token | Uso |
| --- | --- |
| `shadow` | Toast, tooltip |
| `shadow-strong` | Menu da conta |

---

## 4. Layout

| Breakpoint | Regra |
| --- | --- |
| **Desktop (1440)** | Telas de acesso: coluna central de **400–480px**, conteúdo alinhado no centro. Telas logadas: container de ~**1040px** centralizado, topo a **40px**, duas colunas (esquerda ~400px com progresso/chips · divisor vertical · direita com o histórico). **Drawer lateral de 400px** à direita. |
| **Mobile (390)** | Margens laterais de **20px**, uma coluna. O botão "Cadastrar meta" fica **fixo no rodapé**, largura total. O drawer vira **bottom sheet** (com "alça" no topo). Modal de confirmação também vira bottom sheet, com botões empilhados. |

Cabeçalho (logado): logo + intervalo da semana ("22 a 28 de novembro") à esquerda; botão "Cadastrar meta" (só desktop) e avatar com iniciais à direita.

---

## 5. Movimento

| Token | Duração | Uso |
| --- | --- | --- |
| `quick` | 150ms | Hover, troca de cor |
| `fast` | 250ms | Marcar meta, toast, fechar drawer/sheet |
| `medium` | 350ms | Abrir drawer / bottom sheet |

- Curva padrão: `cubic-bezier(0.2, 0, 0, 1)`.
- Com **"reduzir movimento"** ativado no sistema (`prefers-reduced-motion`), **não há animação**.

---

## 6. Ícones

- Biblioteca: **Lucide**, traço de **1.5px**.
- **16px** dentro de texto/botões com label; **20px** em botões só de ícone.
- Ícones usados: `plus`, `minus`, `check`, `circle-check`, `x`, `circle-alert`, `wifi-off`, `loader` (spinner), `eye`, `arrow-left`, `mail`, `log-out`, `undo`, `info`, `pencil`, `trash`, além do logo do Google.

---

## 7. Escrita (tom de voz)

- **pt-BR**, tratando por **"você"**, frases curtas e acolhedoras.
- **Botão começa com verbo**: "Cadastrar meta", "Entrar", "Salvar alterações".
- **Erro diz o que fazer**: "Confira o e-mail e tente de novo".
- Datas: **"05 a 12 de agosto"**, "Hoje (26 de novembro)". Horas: **"08:13"** (24h).
- Carregando: verbo no gerúndio com reticências — "Entrando…", "Salvando…", "Excluindo…".

---

## 8. Regras de interação (estados)

Cada componente segue estas regras em vez de inventar as suas:

- **Foco só aparece pelo teclado** (`:focus-visible`), com anel `focus`.
- **Carregando mantém o tamanho exato** do componente (spinner + texto no gerúndio).
- **Selecionar não muda o peso da fonte.**

| Tipo | Normal | Hover | Pressionado | Foco | Desabilitado | Carregando | Selecionado |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Ação principal** (uma por tela) | fundo `primary`, texto `on-primary` | `primary-hover` | `primary-pressed` | anel `focus` | fundo `fill-1`, texto `text-disabled` | spinner + "Salvando…" | — |
| **Secundário (preenchido)** | fundo `fill-1` | + `tint-hover-soft` | + `tint-pressed` | anel `focus` | texto `text-disabled` | "Enviando…" | — |
| **Com borda** (campo, chip, opção) | fundo `surface`, borda `border` | borda `border-hover` | fundo `fill-1` | anel `focus` | texto `text-disabled` | "…" | borda `primary` + fundo `primary-soft` · **erro:** borda `danger` |
| **Sem borda** (link, item, ícone) | transparente | `tint-hover-soft` | `tint-pressed` | anel `focus` | texto `text-disabled` | "…" | `tint-selected` |

---

## 9. Componentes

### Botão

Altura ~44px, `radius/md`, texto `small-strong`, ícone opcional à esquerda (16px).

| Variante | Uso |
| --- | --- |
| **Primário** | Ação principal da tela (lime) |
| **Secundário** | "Cancelar", "Tentar de novo", "Reenviar link" (`fill-1`) |
| **Ghost** | Ações discretas sem fundo |
| **Com borda** | "Continuar com Google" (ícone do Google), fundo `surface` e borda `border` |
| **Destrutivo** | "Excluir meta" (fundo `danger`) |

Todas as variantes têm estados normal, carregando (spinner) e desabilitado.

### Botão de ícone

Quadrado ~44px, fundo `fill-1`, `radius/md`, ícone 20px. Usado em: editar (lápis), excluir (lixeira), stepper (+/−), voltar (mobile).

### Campo de texto (input)

- Label acima (`small-strong`), campo com altura ~48px, fundo `surface`, borda `border`, `radius/md`, texto `body`.
- Estados: vazio (placeholder), preenchido, **foco** (borda `primary`), **erro** (borda `danger` + mensagem `caption` em `danger` abaixo), desabilitado.
- Texto de ajuda abaixo em `caption`/`text-muted` (ex.: "Mínimo de 8 caracteres.").
- Campo de senha tem botão de olho (mostrar/ocultar).
- Texto longo é cortado com "…".

### Stepper "x na semana"

`[−]  [ 3  x na semana ]  [+]`

Os botões `−` e `+` têm fundo `fill-1`. A caixa do valor é como um campo: fundo `surface` e borda `border`.

- Valor de **1 a 7**. Botão `−` desabilitado no 1, `+` desabilitado no 7.
- Texto de ajuda muda conforme o valor:
  - 1 → "Uma vez já conta."
  - 2 a 6 → "De 1 a 7 vezes por semana."
  - 7 → "Todos os dias da semana."
  - inválido → "Escolha de 1 a 7 vezes." (borda `danger`)

### Chip de meta

Pílula (`radius/full`) com ícone + nome + contagem `feitas/meta` (ex.: "Meditar 3/5").

| Estado | Visual | Comportamento |
| --- | --- | --- |
| **Padrão** | ícone `+`, fundo `surface`, borda tracejada | Clique soma +1 |
| **Feita hoje** | ícone `✓`, sem fundo, borda sólida | Sem clique até meia-noite |
| **Concluída** | ícone `✓` e contagem em `primary`, fundo `fill-1`, sem borda | Não clicável |
| **Desabilitado (offline)** | esmaecido | Clique não faz nada |
| **Nome longo** | corta em **200px** com "…" | Nome completo só no hover do chip |

### Barra de progresso

Trilho `fill-1` com preenchimento `primary`, cantos arredondados. Abaixo: "Você completou X de Y vezes nesta semana." à esquerda e a porcentagem à direita.

### Item de histórico

- **Desktop:** ícone `circle-check` (lime) + "Você completou **Nome** às 21:40" + link "Desfazer". Nome corta em **170px**.
- **Mobile:** ícone + **Nome** (ocupa o espaço livre, corta com "…") + hora + "Desfazer".
- Agrupado por dia com título `title-sm` ("Hoje", "Ontem", "Terça") + data em `caption`.

### Linha de meta (Gerenciar metas)

Nome (`body-strong`) + "3 de 5 vezes nesta semana" (`small`/`text-muted`) à esquerda; botões de ícone **editar** e **excluir** à direita; divisor entre linhas. Meta concluída mostra "1 de 1 · semana fechada".

### Toast

Flutua na parte de baixo (centralizado), fundo `fill-2`, `shadow`, `radius/md`. Ícone + mensagem + ação opcional em `primary-text` ("Desfazer", "Tentar de novo", "Entendi"). Some depois de **6s**.

- Sucesso: ícone `circle-check` lime.
- Erro: ícone `circle-alert` vermelho.

### Alerta inline (banner)

Bloco com ícone + texto, `radius/md`.

- **Informativo:** fundo `fill-1`, ícone `info` (ex.: sessão expirada, sem conexão).
- **Erro:** fundo `danger-bg`, ícone `circle-alert` em `danger`.
- **Sucesso:** fundo `primary-soft`, ícone `circle-check` (ex.: "Semana fechada").

### Drawer / Bottom sheet

- **Desktop:** painel de **400px** à direita, altura total, fundo `surface`, overlay escuro no resto da tela. Título (`title`) + descrição + botão fechar (`x`). Rodapé com "Cancelar" (secundário) e ação primária lado a lado.
- **Mobile:** bottom sheet com alça, cantos superiores `radius/xl`. Sobe junto com o teclado do sistema.

### Modal de confirmação

- **Desktop:** caixa centralizada (~400px), fundo `surface`, sem sombra. Título + texto + botões "Cancelar" e ação destrutiva à direita.
- **Mobile:** bottom sheet com botões empilhados (destrutivo em cima, "Cancelar" embaixo).

### Avatar

Círculo ~36px, fundo `fill-2`, borda `border`, **iniciais** do nome (ex.: "MA") em `caption`.

### Skeleton (carregando)

Blocos `fill-1` com `radius/md`/`radius/full` no formato do conteúdo final (chips, linhas do histórico, linhas de meta). O botão "Cadastrar meta" fica desabilitado enquanto carrega.

### Estado vazio

Ilustração do logo em órbita (círculo com pontos e um ponto lime), título `title`, texto `text-muted` centralizado e botão primário.

### Logo

Ícone circular aberto lime com um ponto + palavra "ritmo" em `text`.

---

## 10. Sugestão de tokens para Tailwind v4

```css
@import "tailwindcss";

@theme {
  --font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;

  --color-bg: var(--color-zinc-950);
  --color-surface: #0f0f12;
  --color-fill-1: var(--color-zinc-900);
  --color-fill-2: #1f1f23;
  --color-border: var(--color-zinc-800);
  --color-border-hover: var(--color-zinc-700);
  --color-divider: var(--color-zinc-900);

  --color-text: var(--color-zinc-100);
  --color-text-muted: var(--color-zinc-400);
  --color-text-placeholder: var(--color-zinc-500);
  --color-text-disabled: var(--color-zinc-600);
  --color-on-primary: var(--color-zinc-950);

  --color-primary: var(--color-lime-400);
  --color-primary-hover: var(--color-lime-300);
  --color-primary-pressed: var(--color-lime-500);
  --color-primary-soft: rgb(163 230 53 / 0.12);
  --color-primary-text: var(--color-lime-300);
  --color-focus: var(--color-lime-300);

  --color-danger: var(--color-red-400);
  --color-danger-bg: #2a1011;

  --radius-sm: 6px;
  --radius-md: 12px;
  --radius-xl: 16px;

  --ease-standard: cubic-bezier(0.2, 0, 0, 1);
}
```
