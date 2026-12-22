/**
 * AVISO DE VENDA
 * --------------
 * POST /api/aviso  é o webhook da InfinitePay. Ela chama aqui quando um
 * pagamento é aprovado, mesmo que o cliente tenha fechado a aba.
 *
 * O aviso da InfinitePay NÃO É ASSINADO: qualquer um pode chamar esta rota
 * dizendo que um pedido foi pago. Por isso nada é aceito de cara — cada aviso
 * é conferido no payment_check da própria InfinitePay antes de valer.
 *
 * Pra ligar (veja LIGAR-O-BANCO.md):
 *   NTFY_TOPICO  (Secret)  nome do canal no app ntfy, só você sabe
 */
import { marcarPago, type EnvPedidos } from './pedidos';

export type EnvAviso = EnvPedidos & {
  NTFY_TOPICO?: string;
};

const API = 'https://api.checkout.infinitepay.io';

/** Manda o push pro celular. Nunca estoura: aviso que falha não pode virar erro. */
export async function avisar(env: EnvAviso, titulo: string, texto: string): Promise<void> {
  const topico = (env.NTFY_TOPICO || '').trim();
  if (!topico) return;
  try {
    await fetch(`https://ntfy.sh/${encodeURIComponent(topico)}`, {
      method: 'POST',
      headers: {
        // Só ASCII nos cabeçalhos: acento aqui quebra o envio.
        Title: titulo.normalize('NFD').replace(/[\u0300-\u036f]/g, '').slice(0, 100),
        Priority: 'high',
        Tags: 'shopping_cart',
        Click: 'https://lloriginal.com.br/',
      },
      body: texto.slice(0, 3000),
    });
  } catch (e) {
    console.log('ntfy', String(e).slice(0, 200));
  }
}

const brl = (c: number) => `R$ ${(c / 100).toFixed(2).replace('.', ',')}`;

/** Monta o recado com o que precisa ser produzido. Sem banco, vai o básico. */
async function textoDoPedido(env: EnvAviso, nsu: string, valorCent: number | null): Promise<string> {
  const linhas: string[] = [];
  if (valorCent != null) linhas.push(`${brl(valorCent)}`);

  if (env.DB) {
    try {
      const r = await env.DB.prepare(
        `SELECT i.nome, i.modelagem, i.tamanho, i.qtd, i.banda,
                p.cep, p.frete_servico, p.cupom, p.origem, p.total_cent
           FROM itens i JOIN pedidos p ON p.nsu = i.pedido_nsu
          WHERE i.pedido_nsu = ?`,
      ).bind(nsu).all();
      const itens = r.results as Record<string, unknown>[];
      if (itens.length) {
        const p = itens[0];
        if (valorCent == null && p.total_cent) linhas.push(brl(Number(p.total_cent)));
        linhas.push('');
        for (const i of itens) {
          const banda = i.banda ? `${String(i.banda).toUpperCase()} · ` : '';
          linhas.push(`${i.qtd}x ${banda}${i.nome} · ${i.modelagem} ${i.tamanho}`);
        }
        linhas.push('');
        if (p.frete_servico) linhas.push(`Envio: ${p.frete_servico} · CEP ${p.cep ?? '?'}`);
        if (p.cupom) linhas.push(`Cupom: ${p.cupom}`);
        if (p.origem) linhas.push(`Veio de: ${p.origem}`);
      }
    } catch (e) {
      console.log('d1 textoDoPedido', String(e).slice(0, 200));
    }
  } else {
    linhas.push('', 'Abra a InfinitePay pra ver o que foi pedido.', '(o banco de pedidos ainda nao esta ligado)');
  }

  linhas.push('', `Pedido ${nsu}`);
  return linhas.join('\n');
}

type AvisoInfinitePay = {
  order_nsu?: string;
  transaction_nsu?: string;
  invoice_slug?: string;
  slug?: string;
  event?: string;
  [k: string]: unknown;
};

/**
 * POST /api/aviso — webhook da InfinitePay.
 * Responde 200 em quase tudo de propósito: webhook que recebe erro fica sendo
 * reenviado pra sempre. O que importa é só avisar quando for pagamento de
 * verdade, confirmado pela própria InfinitePay.
 */
export async function receberAviso(
  request: Request,
  env: EnvAviso & { INFINITEPAY_HANDLE?: string; INFINITYPAY_HANDLE?: string; INFINITEPAY_API_KEY?: string; INFINITYPAY_API_KEY?: string },
): Promise<Response> {
  const ok = () => new Response('ok', { status: 200 });

  let corpo: AvisoInfinitePay;
  try {
    corpo = (await request.json()) as AvisoInfinitePay;
  } catch {
    return ok();
  }

  const order_nsu = String(corpo.order_nsu ?? '').trim();
  const transaction_nsu = String(corpo.transaction_nsu ?? '').trim();
  const slug = String(corpo.invoice_slug ?? corpo.slug ?? '').trim();
  if (!order_nsu || !transaction_nsu || !slug) {
    console.log('aviso incompleto', JSON.stringify(corpo).slice(0, 300));
    return ok();
  }

  const handle = (env.INFINITEPAY_HANDLE || env.INFINITYPAY_HANDLE || '').trim().replace(/^\$/, '');
  const chave = (env.INFINITEPAY_API_KEY || env.INFINITYPAY_API_KEY || '').trim();
  if (!handle) return ok();

  // O aviso não vale nada sozinho. Quem decide se foi pago é a InfinitePay.
  let pago = false;
  let valorCent: number | null = null;
  let forma: string | null = null;
  try {
    const r = await fetch(`${API}/payment_check`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...(chave ? { 'X-Api-Key': chave } : {}) },
      body: JSON.stringify({ handle, order_nsu, transaction_nsu, slug }),
    });
    const d = (await r.json()) as { success?: boolean; paid?: boolean; paid_amount?: number; capture_method?: string };
    pago = d.paid === true && d.success !== false;
    valorCent = typeof d.paid_amount === 'number' ? d.paid_amount : null;
    forma = d.capture_method ?? null;
  } catch (e) {
    console.log('payment_check no aviso', String(e).slice(0, 200));
    // Erro de rede: devolve 502 de propósito, pra InfinitePay tentar de novo.
    return new Response('tenta de novo', { status: 502 });
  }

  if (!pago) return ok();

  await marcarPago(env, order_nsu, { transacao: transaction_nsu, forma });
  await avisar(env, 'Venda no site da LL', await textoDoPedido(env, order_nsu, valorCent));
  return ok();
}
