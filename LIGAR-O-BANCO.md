# Como ligar o banco de pedidos

O código já está pronto e no ar, **desligado**. Enquanto o banco não existir, o
site funciona exatamente como hoje: ele só não guarda o que foi vendido.

São seis passos, uns 15 minutos. Precisa ser você porque todos exigem a sua
conta da Cloudflare.

---

## 1. Criar o banco

No seu computador, dentro da pasta do projeto:

```bash
npx wrangler d1 create ll-pedidos
```

Ele imprime um bloco com um `database_id`. Copie esse id.

## 2. Ligar o banco no site

Abra `wrangler.jsonc`. Lá no fim tem este bloco comentado:

```
// "d1_databases": [
//   { "binding": "DB", "database_name": "ll-pedidos", "database_id": "COLE_O_ID_AQUI" }
// ],
```

Tire as `//` das três linhas e troque `COLE_O_ID_AQUI` pelo id do passo 1.

## 3. Criar as tabelas

```bash
npx wrangler d1 execute ll-pedidos --remote --file=migrations/0001_pedidos.sql
```

## 4. Ligar o aviso de venda no celular

Instale o app **ntfy** (gratuito, Android e iPhone). Nele, toque em assinar
e invente um nome de canal — algo que ninguém adivinhe, tipo
`ll-vendas-7f3k9x`. Não precisa criar conta.

Depois, no painel: **Workers → lloriginal-site → Settings → Variables and
secrets → Add**, tipo **Secret**, nome `NTFY_TOPICO`, valor esse mesmo nome.

Quem souber o nome do canal vê seus avisos de venda, então não use
`ll-vendas`. Invente algo com números no fim.

## 5. Avisar a InfinitePay onde mandar o aviso

No painel da InfinitePay, na parte de Checkout/webhook, cadastre:

```
https://lloriginal.com.br/api/aviso
```

e marque o evento de **pagamento aprovado**.

É isso que faz você ser avisado mesmo quando o cliente paga e fecha a aba
sem voltar pro site.

## 6. Criar a senha do relatório

No painel: **Workers → lloriginal-site → Settings → Variables and secrets →
Add**, tipo **Secret**, nome `RELATORIO_CHAVE`, valor uma senha que só você
saiba. Não precisa ser bonita, mas não use `123`: quem tiver essa senha vê
todo o seu faturamento.

Depois é só dar push. O deploy automático faz o resto.

---

---

## O que o aviso traz

Com o banco ligado, o push chega assim:

```
Venda no site da LL
R$ 254,66

2x Technics · Básica M
1x TRUST · Camisa oficial Trust · Oversized G

Envio: IMile Standard · CEP 01001000
Cupom: INDICA10
Veio de: REELS-DEVIL-01

Pedido LL-AV2
```

Ou seja: o que produzir, pra onde mandar e qual vídeo trouxe a venda, sem
abrir nada. Sem o banco ligado, o push vem só com o valor e o número do
pedido, e você olha o resto na InfinitePay.

O aviso da InfinitePay **não é assinado**: qualquer um poderia chamar aquele
endereço dizendo que um pedido foi pago. Por isso o site não acredita no
aviso — ele pergunta pra própria InfinitePay, no `payment_check`, antes de
marcar como pago e te avisar.

## O que você ganha

Abrindo `lloriginal.com.br/api/relatorio?chave=SUA_SENHA` você vê:

- **Quanto cada banda vendeu**, em peças e em reais. É a base do repasse.
- **Qual vídeo trouxe a venda**, pela marca que já vai no número do pedido
  (aquele `?v=` que você põe no link do direct).
- **Quantos chegaram no pagamento e desistiram**, e a taxa de fechamento.

Por padrão mostra os últimos 30 dias. Pra mudar, acrescente `&desde=2026-01-01`.

## O que isso destrava depois

Com o pedido guardado dá pra fazer, numa próxima:

- mensagem automática no WhatsApp e no e-mail depois da compra;
- cupom por pessoa, em vez do código fixo que qualquer um adivinha;
- recompensa de recompra, porque dá pra saber quem já comprou;
- uma página de repasse pra banda ver as vendas dela — que é exatamente a
  objeção que apareceu na conversa de 22/12 ("o dinheiro não é repassado").

## Se der errado

Nada quebra. Se o banco sair do ar ou o id estiver errado, o site continua
vendendo normalmente e só deixa de registrar. Cada acesso ao banco está dentro
de um `try`, e o pedido é gravado **depois** de o link de pagamento já existir.
