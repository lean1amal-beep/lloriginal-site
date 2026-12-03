# Site LL Original

Site estático em Astro, que substitui a Nuvemshop. Toda venda é fechada no WhatsApp.

## Rodar no computador

```bash
npm install
npm run dev
```

Abre em http://localhost:4321

## Onde editar cada coisa

| O quê | Arquivo |
| --- | --- |
| Número do WhatsApp, e-mail, Instagram | `src/config.ts` → `SITE` |
| Preços (peça própria, combo, faixas de encomenda) | `src/config.ts` |
| Prazo, desconto de primeira compra, corte do parcelamento, troca | `src/config.ts` → `CONDICOES` |
| Estampas do catálogo | `src/data/estampas.ts` + foto em `public/produtos/` |
| Modelagens, preço sob consulta, tabelas de medidas | `src/data/modelagens.ts` |
| Gêneros, temas e públicos (filtros e páginas /camisetas/) | `src/data/taxonomia.ts` |
| Fotos de trabalhos para bandas (portfólio) | `src/data/portfolio.ts` + foto em `public/portfolio/` |
| Endereços antigos da Nuvemshop que redirecionam | `public/_redirects` |

### Adicionar uma estampa nova

1. Salve a foto quadrada (1024×1024, fundo neutro) em `public/produtos/nome-da-estampa.webp`.
2. Em `src/data/estampas.ts`, copie um bloco existente e troque `id` (igual ao nome do arquivo), `nome`, `descricao`, `cor`, `fotoModelagem` e as tags.
3. Use `destaque: true` para aparecer na página inicial e `novidade: true` para o selo "Novo".

As páginas de coleção (`/camisetas/rock/`, `/camisetas/pra-dj/` etc.) aparecem sozinhas quando a tag tem pelo menos uma estampa.

## Publicar no Cloudflare (Workers, grátis)

O site roda como um Worker do Cloudflare chamado `lloriginal-site`, ligado ao repositório do GitHub.
A configuração está em `wrangler.jsonc`: o Cloudflare roda `npm run build` (gera `dist/`) e depois `npx wrangler deploy`.

Cada alteração enviada ao GitHub publica o site de novo automaticamente.

- Endereço provisório: `lloriginal-site.<sua-conta>.workers.dev` (aparece no painel do Worker).
- Domínio: no Worker, **Settings → Domains & Routes → Add → Custom domain** → `lloriginal.com.br` (e `www.lloriginal.com.br`).
  Antes disso, o domínio precisa estar no Cloudflare (**Add a domain**) e os DNS do Registro.br apontando para os nameservers que o Cloudflare indicar.

### Calculadora de frete (Melhor Envio)

- Código: `worker/frete.ts` (responde em `/api/frete?cep=...&qtd=...`).
- CEP de origem, tamanho do pacote e opções: `src/config.ts` → `FRETE`.
- Token: no Worker, **Settings → Variables and Secrets → Add** → tipo **Secret**, nome `MELHOR_ENVIO_TOKEN`, valor = token gerado no painel do Melhor Envio. Nunca coloque o token no código.
- Sem token, a calculadora só mostra a opção Uber Moto para CEPs da cidade do Rio.

### Antes de cancelar a Nuvemshop

- Confirme no Registro.br que o domínio `lloriginal.com.br` está no nome do Leandro, e não da Nuvemshop.
- Só cancele depois que o site novo estiver no ar no domínio.
- As fotos dos produtos já estão salvas em `public/produtos/` e não dependem mais da Nuvemshop.
