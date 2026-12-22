/**
 * CHECKOUT — InfinitePay (Checkout Integrado)
 * -------------------------------------------
 * POST /api/checkout   monta o pedido, cria o link de pagamento e devolve a URL.
 * GET  /api/pagamento  confere se um pedido foi mesmo pago (payment_check).
 *
 * Variáveis no Cloudflare (Worker lloriginal-site → Settings → Variables and secrets):
 *   INFINITEPAY_HANDLE   (Text)    sua InfiniteTag, SEM o $
 *   INFINITEPAY_API_KEY  (Secret)  chave inchk_... de Configurações do Checkout
 * As grafias INFINITYPAY_* (com Y) também funcionam, porque é um erro fácil.
 *
 * Regra de ouro: o preço NUNCA vem do navegador. O site manda só id da estampa,
 * modelagem, tamanho e quantidade; o valor é recalculado aqui, a partir de
 * src/config.ts e src/data/. Assim ninguém edita o preço no console do navegador.
 */
import { PRECO_PROPRIA, FAIXA_PRECO, CONDICOES, SITE } from '../src/config';
import { ESTAMPAS } from '../src/data/estampas';
import { bandaPorSlug, produtoDaBanda } from '../src/data/bandas';
import { conferirCupom } from './cupons';
import { MODELAGENS } from '../src/data/modelagens';
import { resumir, type ItemSacola } from '../src/lib/sacola';
import { cotarFrete, type Env as EnvFrete } from './frete';
import { registrarPedido, marcarPago, type EnvPedidos } from './pedidos';

export type Env = EnvFrete & EnvPedidos & {
  INFINITEPAY_HANDLE?: string;
  INFINITEPAY_API_KEY?: string;
  /** Grafias com "Y" aceitas também: é fácil escrever InfinityPay por engano. */
  INFINITYPAY_HANDLE?: string;
  INFINITYPAY_API_KEY?: string;
};

/** Lê a variável aceitando as duas grafias, e tira espaço que vem do copiar e colar. */
const varEnv = (...valores: (string | undefined)[]) => (valores.find((v) => v && v.trim()) || '').trim();

const API = 'https://api.checkout.infinitepay.io';
/** Quantos dias o link de pagamento continua valendo. */
const VALIDADE_DIAS = 7;

const json = (dados: unknown, status = 200) =>
  new Response(JSON.stringify(dados), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

const cent = (reais: number) => Math.round(reais * 100);

type ItemPedido = { id?: string; mod?: string; tam?: string; qtd?: number; banda?: string };
type CorpoPedido = {
  itens?: ItemPedido[];
  cupom?: string;
  cep?: string;
  freteServico?: string;
  /** De onde veio a visita (?v= no link do direct). Vai junto no pedido. */
  origem?: string;
};

/** Só letras, números e hífen, curto: isso vai no número do pedido. */
const limparOrigem = (v: unknown) =>
  String(v ?? '').trim().toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 16);

/** Recria a sacola a partir do catálogo. Devolve erro legível se algo não bate. */
function montarSacola(itens: ItemPedido[]): { sacola: ItemSacola[] } | { erro: string } {
  if (!Array.isArray(itens) || !itens.length) return { erro: 'Sacola vazia.' };
  if (itens.length > 40) return { erro: 'Pedido grande demais pro site. Fala com a gente no WhatsApp.' };

  const sacola: ItemSacola[] = [];
  for (const it of itens) {
    const m = MODELAGENS.find((x) => x.id === it.mod && x.ativa);
    if (!m) return { erro: 'Um dos itens saiu do catálogo. Atualize a página.' };
    if (!m.grade.includes(String(it.tam))) return { erro: `Tamanho ${it.tam} não existe na ${m.nome}.` };

    const faixa = FAIXA_PRECO[m.id] ?? null;
    if (!faixa) return { erro: `A ${m.nome} a gente fecha no WhatsApp, não dá pra pagar pelo site ainda.` };
    const qtd = Math.min(99, Math.max(1, Math.floor(Number(it.qtd) || 1)));

    // Merch de banda: preço fechado, sem combo e fora do desconto de primeira
    // compra. Por isso vai com `faixa: null`, que é o que o resumir() lê.
    if (it.banda) {
      const banda = bandaPorSlug(String(it.banda));
      const prod = banda && produtoDaBanda(banda.slug, String(it.id));
      if (!banda || !prod) return { erro: 'Um dos itens saiu do catálogo. Atualize a página.' };
      if (prod.esgotado) return { erro: `A ${prod.nome} está fora de produção no momento.` };
      if (!prod.modelagens.includes(m.id)) return { erro: `A ${prod.nome} não tem ${m.nome}.` };
      sacola.push({
        id: prod.id,
        nome: prod.nome,
        imagem: prod.imagem,
        mod: m.id,
        modNome: m.nome,
        tam: String(it.tam),
        qtd,
        preco: PRECO_PROPRIA[faixa].unidade,
        combo: null,
        faixa: null,
        banda: banda.slug,
        bandaNome: banda.nome,
      });
      continue;
    }

    const e = ESTAMPAS.find((x) => x.id === it.id);
    if (!e) return { erro: 'Um dos itens saiu do catálogo. Atualize a página.' };
    if (e.linha !== 'estampa') {
      return { erro: `${e.nome} a gente fecha no WhatsApp, não dá pra pagar pelo site ainda.` };
    }
    sacola.push({
      id: e.id,
      nome: e.nome,
      imagem: e.imagem,
      mod: m.id,
      modNome: m.nome,
      tam: String(it.tam),
      qtd,
      preco: PRECO_PROPRIA[faixa].unidade,
      combo: PRECO_PROPRIA[faixa].combo2,
      faixa,
    });
  }
  return { sacola };
}

/**
 * Reparte o total (já com combo e desconto) entre as linhas do pedido, pra que a
 * InfinitePay mostre item por item e a soma bata no centavo. A sobra vai na última.
 */
function linhasDoPedido(sacola: ItemSacola[], totalCent: number, brutoCent: number) {
  // A quantidade vai escrita na descrição porque cada linha é mandada como 1
  // item com o valor já fechado (combo e desconto repartidos). Sem isso o
  // cliente leria "1 Oversized M" num combo de duas peças.
  const linhas = sacola.map((i) => ({
    description: `${i.qtd > 1 ? `${i.qtd}× ` : ''}${i.bandaNome ? `${i.bandaNome} · ` : ''}${i.nome} · ${i.modNome} ${i.tam}`.slice(0, 180),
    quantity: i.qtd,
    bruto: cent(i.preco! * i.qtd),
    // Merch de banda tem preço fechado: não entra no rateio do desconto, senão
    // a linha da banda sairia menor do que ela vendeu e o repasse ficaria errado.
    fixo: i.faixa == null,
  }));
  const fixoCent = linhas.reduce((t, l) => t + (l.fixo ? l.bruto : 0), 0);
  const brutoVar = brutoCent - fixoCent;
  const totalVar = totalCent - fixoCent;
  const ultimoVar = linhas.map((l) => l.fixo).lastIndexOf(false);

  let usado = 0;
  const itens = linhas.map((l, n) => {
    let valor: number;
    if (l.fixo) valor = l.bruto;
    else if (n === ultimoVar) valor = totalVar - usado;
    else valor = Math.floor((l.bruto * totalVar) / brutoVar);
    if (!l.fixo) usado += valor;
    return { description: l.description, quantity: 1, price: valor };
  });
  // Se alguma linha ficou abaixo de R$ 1,00 (mínimo da InfinitePay), manda uma linha só.
  if (itens.some((i) => i.price < 100)) {
    const resumo = sacola.map((i) => `${i.qtd}× ${i.nome} ${i.modNome} ${i.tam}`).join(', ');
    return [{ description: `Pedido LL Original — ${resumo}`.slice(0, 180), quantity: 1, price: totalCent }];
  }
  return itens;
}

/** Recota o frete no Melhor Envio: o valor não pode vir do navegador. */
async function freteConfirmado(
  env: Env,
  cep: string,
  qtd: number,
  servico: string,
): Promise<{ servico: string; preco: number } | null> {
  if (!cep || !servico) return null;
  try {
    const r = await cotarFrete(new Request(`https://lloriginal.com.br/api/frete?cep=${cep}&qtd=${qtd}`), env);
    const d = (await r.json()) as { opcoes?: { servico: string; preco: number | null }[] };
    const alvo = servico.trim().toLowerCase();
    const op = d.opcoes?.find((o) => o.servico.trim().toLowerCase() === alvo && o.preco != null);
    return op ? { servico: op.servico, preco: op.preco! } : null;
  } catch {
    return null;
  }
}

const novoNsu = () =>
  `LL-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;

/** A doc da InfinitePay não publica o nome do campo da URL: procura a primeira URL da resposta. */
function acharUrl(v: unknown, nivel = 0): string | null {
  if (nivel > 4) return null;
  if (typeof v === 'string') return /^https?:\/\//.test(v) ? v : null;
  if (Array.isArray(v)) {
    for (const x of v) {
      const u = acharUrl(x, nivel + 1);
      if (u) return u;
    }
    return null;
  }
  if (v && typeof v === 'object') {
    for (const x of Object.values(v as Record<string, unknown>)) {
      const u = acharUrl(x, nivel + 1);
      if (u) return u;
    }
  }
  return null;
}

/**
 * GET /api/cupom?codigo=X&subtotal=123.45
 * Diz se o código vale e quanto vale. Quem confere de verdade, na hora de
 * cobrar, é o /api/checkout: isto aqui é só pra sacola poder mostrar.
 */
export const checarCupom = async (request: Request) => {
  const q = new URL(request.url).searchParams;
  const subtotal = Number(q.get('subtotal')) || 0;
  const chec = conferirCupom(q.get('codigo') || '', subtotal);
  if (!chec.ok) return json({ ok: false, erro: chec.erro }, 200);
  const { codigo, tipo, valor, descricao } = chec.cupom;
  return json({ ok: true, cupom: { codigo, tipo, valor, descricao } });
};

export const criarCheckout = async (request: Request, env: Env) => {
  const handle = varEnv(env.INFINITEPAY_HANDLE, env.INFINITYPAY_HANDLE).replace(/^\$/, '');
  const chave = varEnv(env.INFINITEPAY_API_KEY, env.INFINITYPAY_API_KEY);
  if (!handle || !chave) return json({ erro: 'Pagamento pelo site ainda não está ligado.' }, 503);

  let corpo: CorpoPedido;
  try {
    corpo = (await request.json()) as CorpoPedido;
  } catch {
    return json({ erro: 'Pedido ilegível.' }, 400);
  }

  const montado = montarSacola(corpo.itens ?? []);
  if ('erro' in montado) return json({ erro: montado.erro }, 400);
  const { sacola } = montado;

  // O cupom é conferido aqui, no servidor. O que o navegador manda é só o
  // código digitado: quem decide se vale, e quanto vale, é este código.
  const semCupom = resumir(sacola, null);
  let cupom = null as Parameters<typeof resumir>[1];
  if (corpo.cupom) {
    const chec = conferirCupom(corpo.cupom, semCupom.bruto - semCupom.fixosTotal);
    if (!chec.ok) return json({ erro: chec.erro }, 400);
    const c = chec.cupom;
    cupom = { codigo: c.codigo, tipo: c.tipo, valor: c.valor, descricao: c.descricao };
  }

  const r = resumir(sacola, cupom);
  const totalCent = cent(r.total);
  const brutoCent = cent(r.semCombo);
  if (totalCent < 100) return json({ erro: 'Valor abaixo do mínimo de R$ 1,00.' }, 400);

  const itens = linhasDoPedido(sacola, totalCent, brutoCent);

  const cep = (corpo.cep || '').replace(/\D/g, '');
  const pecas = sacola.reduce((n, i) => n + i.qtd, 0);
  const servicoPedido = (corpo.freteServico || '').trim();
  const frete = await freteConfirmado(env, cep, Math.min(20, pecas), servicoPedido);
  // Se o cliente escolheu um frete pago e a recotação falhou, não dá pra cobrar
  // menos do que custa: melhor pedir pra recalcular do que enviar no prejuízo.
  if (servicoPedido && !frete) {
    return json({ erro: 'A cotação do frete venceu. Calcule o frete de novo e tenta outra vez.' }, 409);
  }
  // Com cupom de frete grátis a linha do frete não vai: a InfinitePay não aceita
  // item de R$ 0,00. O código do cupom fica no número do pedido pra dar rastro.
  if (frete && !r.freteGratis) {
    itens.push({ description: `Frete · ${frete.servico}`.slice(0, 180), quantity: 1, price: cent(frete.preco) });
  }

  const origem = new URL(request.url).origin;
  const marca = limparOrigem(corpo.origem);
  // A origem e o cupom vão no número do pedido, que é o que aparece na
  // InfinitePay. É assim que dá pra saber qual vídeo trouxe a venda sem
  // precisar de banco de dados.
  const nsu = [novoNsu(), marca, cupom?.codigo].filter(Boolean).join('-').slice(0, 60);
  const validade = new Date(Date.now() + VALIDADE_DIAS * 864e5).toISOString();

  const payload = {
    handle,
    order_nsu: nsu,
    redirect_url: `${origem}/pedido/`,
    items: itens,
    options: {
      // 3x sem juros acima do corte: a LL absorve a taxa dessas parcelas.
      assured_installments: r.total >= CONDICOES.parcelamentoCorte ? CONDICOES.parcelasSemJuros : 1,
      single_payment: true,
      valid_until: validade,
      payment_methods_enabled: ['credit_card', 'pix'],
    },
  };

  let resposta: Response;
  try {
    resposta = await fetch(`${API}/links`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'X-Api-Key': chave },
      body: JSON.stringify(payload),
    });
  } catch {
    return json({ erro: 'Não deu pra falar com o pagamento agora. Tenta de novo ou manda no WhatsApp.' }, 502);
  }

  const texto = await resposta.text();
  if (!resposta.ok) {
    console.log('infinitepay /links', resposta.status, texto.slice(0, 500));
    return json({ erro: 'O pagamento recusou o pedido. Manda no WhatsApp que a gente resolve.' }, 502);
  }

  let dados: unknown;
  try {
    dados = JSON.parse(texto);
  } catch {
    dados = texto;
  }
  const url = acharUrl(dados);
  if (!url) {
    console.log('infinitepay /links sem url', texto.slice(0, 500));
    return json({ erro: 'O pagamento não devolveu o link. Manda no WhatsApp que a gente resolve.' }, 502);
  }

  // Guarda o pedido como 'criado'. Se o banco estiver fora, não faz nada e a
  // venda segue igual: registrar nunca pode atrapalhar vender.
  await registrarPedido(env, {
    nsu,
    totalCent: totalCent + (frete && !r.freteGratis ? cent(frete.preco) : 0),
    freteCent: frete && !r.freteGratis ? cent(frete.preco) : 0,
    freteServico: frete?.servico ?? null,
    cep,
    cupom: cupom?.codigo ?? null,
    origem: marca,
    sacola,
  });

  return json({
    url,
    pedido: nsu,
    total: r.total + (frete?.preco ?? 0),
    frete: frete?.servico ?? null,
    whatsapp: SITE.whatsapp,
  });
};

export const conferirPagamento = async (request: Request, env: Env) => {
  const handle = varEnv(env.INFINITEPAY_HANDLE, env.INFINITYPAY_HANDLE).replace(/^\$/, '');
  const chave = varEnv(env.INFINITEPAY_API_KEY, env.INFINITYPAY_API_KEY);
  if (!handle) return json({ erro: 'Pagamento não configurado.' }, 503);

  const q = new URL(request.url).searchParams;
  const order_nsu = q.get('order_nsu') || '';
  const transaction_nsu = q.get('transaction_nsu') || '';
  const slug = q.get('slug') || '';
  if (!order_nsu || !transaction_nsu || !slug) return json({ pago: false, erro: 'Faltam dados do pedido.' }, 400);

  try {
    const r = await fetch(`${API}/payment_check`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(chave ? { 'X-Api-Key': chave } : {}),
      },
      body: JSON.stringify({ handle, order_nsu, transaction_nsu, slug }),
    });
    const d = (await r.json()) as { success?: boolean; paid?: boolean; paid_amount?: number; capture_method?: string };
    const pago = d.paid === true && d.success !== false;
    // Só marca pago depois de a própria InfinitePay confirmar. O navegador
    // pode dizer o que quiser: quem decide é esta resposta.
    if (pago) await marcarPago(env, order_nsu, { transacao: transaction_nsu, forma: d.capture_method ?? null });
    return json({
      pago,
      valor: typeof d.paid_amount === 'number' ? d.paid_amount / 100 : null,
      forma: d.capture_method ?? null,
      pedido: order_nsu,
    });
  } catch {
    return json({ pago: false, erro: 'Não deu pra conferir agora.' }, 502);
  }
};
