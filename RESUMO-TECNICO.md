# LL Original — resumo técnico

Loja/catálogo estático em https://lloriginal.com.br. Substituiu uma Nuvemshop.
Venda fecha no WhatsApp; não há checkout nem backend de pedidos.

## Stack

- **Astro 5**, build estático (SSG). Sem React, sem framework de UI.
- **TypeScript** nos dados e na lógica de cliente.
- **CSS puro**, escopado por componente do Astro + um `global.css` com design tokens.
  Sem Tailwind, sem CSS-in-JS.
- Fontes self-hosted via `@fontsource` (Space Grotesk + IBM Plex Mono).
- `@astrojs/sitemap` para o sitemap.xml.
- `trailingSlash: 'always'`.

## Deploy

- **Cloudflare Workers** com *static assets* (`wrangler.jsonc`).
  O `dist/` do Astro é servido pelo binding `ASSETS`.
- **Workers Builds**: push na `main` do GitHub dispara `npm run build` e
  `npx wrangler deploy`. Não há CI próprio.
- `run_worker_first: true` — o worker roda em toda requisição, não só em `/api/*`,
  porque o redirect de `www` → apex precisa interceptar antes dos assets.
- Domínio: Custom Domains do Worker para o apex e para o `www`. Cloudflare emite
  e renova o certificado.
- Analytics ainda não ligado.

## O pouco de servidor que existe

`worker/index.ts` (25 linhas) faz duas coisas:

1. Redirect 301 de `www.lloriginal.com.br` para o apex, preservando o path.
2. Roteia `GET /api/frete` para `worker/frete.ts`.

`worker/frete.ts` cota frete na API do **Melhor Envio**: recebe CEP e quantidade,
monta o pacote (peso/dimensões por peça), chama a API e devolve as opções já
filtradas e ordenadas. O token fica como **Secret** do Worker
(`MELHOR_ENVIO_TOKEN`), nunca no repo. Resposta com `cache-control: no-store`.

## Conteúdo e dados

Não existe CMS nem banco. Tudo é TypeScript tipado em `src/data/`:

- `estampas.ts` — catálogo (id, nome, descrição, imagem, tags, modelagens)
- `modelagens.ts` — modelagens e tabela de medidas
- `taxonomia.ts` — categorias/tags
- `portfolio.ts` — trabalhos feitos para bandas
- `feedbacks.ts` — prints de clientes
- `hero.ts` — hero da home, com campanha sazonal ligada/desligada por constante

`src/config.ts` centraliza preços, condições de pagamento, prazos e o número do
WhatsApp. Mudou o preço ali, muda em todo o site (inclusive nos textos gerados).

Rotas dinâmicas: `src/pages/estampas/[id].astro` e `camisetas/[slug].astro`
geram as páginas no build a partir desses arquivos.

## Sacola

`src/lib/sacola.ts` — carrinho inteiramente no cliente, em `localStorage`
(chave `ll-sacola-v1`). Sem servidor, sem sessão.

- Agrupa por faixa de preço e calcula combo (2 peças da mesma faixa por preço
  promocional), desconto de primeira compra e total.
- Sincroniza o contador do header via `CustomEvent('sacola')` + evento `storage`
  (para abas abertas em paralelo).
- `src/lib/whatsapp.ts` monta a mensagem final: itens com modelagem, tamanho e
  link, totais e frete escolhido. Usa `location.origin` nos links.

## Decisões que valem citar

- **Estático por padrão.** Só virou código de servidor o que não dava para ser
  estático (cotação de frete e o redirect de www).
- **Preço e política em um arquivo só**, para não haver duas verdades no site.
- **Sem checkout.** Pedido fecha no WhatsApp numa mensagem só, montada pela sacola.
  Pagamento no site (Mercado Pago) está em avaliação, não implementado.
- Lighthouse mobile: performance 99–100, SEO 100, acessibilidade 100,
  boas práticas 100.
