/**
 * REGISTRO DE PEDIDOS (Cloudflare D1)
 * -----------------------------------
 * Guarda cada pedido e cada peça vendida, pra responder três perguntas que
 * hoje ninguém consegue responder:
 *   1. Quanto cada banda vendeu? (é o repasse dela)
 *   2. Qual vídeo trouxe a venda? (o ?v= do link do direct)
 *   3. Quanta gente chegou no pagamento e desistiu?
 *
 * TUDO AQUI É OPCIONAL. Enquanto o banco não existir (env.DB vazio), cada
 * função devolve sem fazer nada e o site funciona igual. Nenhuma falha de
 * banco pode derrubar uma venda: por isso todo acesso está dentro de try.
 *
 * Pra ligar, veja migrations/0001_pedidos.sql e a chave RELATORIO_CHAVE.
 */
import type { ItemSacola } from '../src/lib/sacola';

/**
 * O pedacinho do D1 que a gente usa. Declarado à mão pra não precisar instalar
 * @cloudflare/workers-types só por causa disto: o Astro já manda nos tipos do
 * projeto e as duas bibliotecas brigam.
 */
type D1Resultado = { results: unknown[] };
type D1Consulta = { bind: (...v: unknown[]) => D1Consulta; run: () => Promise<unknown>; all: () => Promise<D1Resultado> };
export type D1Banco = { prepare: (sql: string) => D1Consulta; batch: (c: D1Consulta[]) => Promise<D1Resultado[]> };

/** O binding DB só existe depois que o banco for criado e amarrado no wrangler.jsonc. */
export type EnvPedidos = {
  DB?: D1Banco;
  /** Senha do /api/relatorio. Sem ela, o relatório fica desligado. */
  RELATORIO_CHAVE?: string;
};

const cent = (reais: number) => Math.round(reais * 100);

export type DadosPedido = {
  nsu: string;
  totalCent: number;
  freteCent: number;
  freteServico: string | null;
  cep: string;
  cupom: string | null;
  origem: string;
  sacola: ItemSacola[];
};

/**
 * Grava o pedido assim que o link de pagamento é criado, com status 'criado'.
 * Devolve sempre, inclusive quando o banco está fora: a venda vale mais que o
 * registro dela.
 */
export async function registrarPedido(env: EnvPedidos, p: DadosPedido): Promise<void> {
  if (!env.DB) return;
  try {
    const agora = new Date().toISOString();
    const pecas = p.sacola.reduce((n, i) => n + i.qtd, 0);
    const linhas = [
      // ON CONFLICT em vez de INSERT OR REPLACE: se por algum motivo o mesmo
      // número de pedido voltar aqui depois de pago, o pagamento não pode ser
      // apagado e virar 'criado' de novo.
      env.DB.prepare(
        `INSERT INTO pedidos
           (nsu, criado_em, status, total_cent, frete_cent, frete_servico, cep, cupom, origem, pecas)
         VALUES (?, ?, 'criado', ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT (nsu) DO UPDATE SET
           criado_em = excluded.criado_em, total_cent = excluded.total_cent,
           frete_cent = excluded.frete_cent, frete_servico = excluded.frete_servico,
           cep = excluded.cep, cupom = excluded.cupom, origem = excluded.origem,
           pecas = excluded.pecas
         WHERE pedidos.status <> 'pago'`,
      ).bind(
        p.nsu, agora, p.totalCent, p.freteCent, p.freteServico,
        p.cep || null, p.cupom, p.origem || null, pecas,
      ),
      // Se o mesmo número de pedido for gravado de novo, as peças antigas saem
      // antes, senão elas dobrariam. Pedido já pago fica intocado.
      env.DB.prepare(
        `DELETE FROM itens WHERE pedido_nsu = ?
           AND NOT EXISTS (SELECT 1 FROM pedidos WHERE nsu = ? AND status = 'pago')`,
      ).bind(p.nsu, p.nsu),
      ...p.sacola.map((i) =>
        env.DB!.prepare(
          `INSERT INTO itens (pedido_nsu, produto_id, banda, nome, modelagem, tamanho, qtd, preco_cent)
           SELECT ?, ?, ?, ?, ?, ?, ?, ?
            WHERE NOT EXISTS (SELECT 1 FROM pedidos WHERE nsu = ? AND status = 'pago')`,
        ).bind(p.nsu, i.id, i.banda ?? null, i.nome, i.modNome, i.tam, i.qtd, cent(i.preco ?? 0), p.nsu),
      ),
    ];
    await env.DB.batch(linhas);
  } catch (e) {
    console.log('d1 registrarPedido', String(e).slice(0, 200));
  }
}

/** Marca como pago. Chamado só depois de a InfinitePay confirmar no payment_check. */
export async function marcarPago(
  env: EnvPedidos,
  nsu: string,
  dados: { transacao?: string; forma?: string | null } = {},
): Promise<void> {
  if (!env.DB || !nsu) return;
  try {
    await env.DB.prepare(
      `UPDATE pedidos SET status = 'pago', pago_em = ?, transacao = ?, forma = ?
        WHERE nsu = ? AND status <> 'pago'`,
    ).bind(new Date().toISOString(), dados.transacao ?? null, dados.forma ?? null, nsu).run();
  } catch (e) {
    console.log('d1 marcarPago', String(e).slice(0, 200));
  }
}

const json = (dados: unknown, status = 200) =>
  new Response(JSON.stringify(dados, null, 2), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

/**
 * GET /api/relatorio?chave=...&desde=2026-01-01
 *
 * Devolve o que foi vendido: total por banda (pro repasse), total por origem
 * (qual vídeo trouxe) e quantos pedidos pararam no meio do pagamento.
 * Só conta pedido pago.
 */
export async function relatorio(request: Request, env: EnvPedidos): Promise<Response> {
  const chave = (env.RELATORIO_CHAVE || '').trim();
  if (!chave) return json({ erro: 'Relatório não configurado.' }, 503);
  const q = new URL(request.url).searchParams;
  if ((q.get('chave') || '') !== chave) return json({ erro: 'Chave inválida.' }, 401);
  if (!env.DB) return json({ erro: 'Banco não ligado.' }, 503);

  // Padrão: últimos 30 dias.
  const desde = q.get('desde') || new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);

  try {
    const [bandas, origens, totais] = await env.DB.batch([
      env.DB.prepare(
        `SELECT COALESCE(i.banda, 'LL') AS banda,
                SUM(i.qtd)                AS pecas,
                SUM(i.qtd * i.preco_cent) AS bruto_cent
           FROM itens i JOIN pedidos p ON p.nsu = i.pedido_nsu
          WHERE p.status = 'pago' AND p.pago_em >= ?
          GROUP BY 1 ORDER BY bruto_cent DESC`,
      ).bind(desde),
      env.DB.prepare(
        `SELECT COALESCE(origem, '(sem marca)') AS origem,
                COUNT(*) AS pedidos, SUM(total_cent) AS total_cent
           FROM pedidos
          WHERE status = 'pago' AND pago_em >= ?
          GROUP BY 1 ORDER BY total_cent DESC`,
      ).bind(desde),
      env.DB.prepare(
        `SELECT
           SUM(CASE WHEN status = 'pago'   THEN 1 ELSE 0 END) AS pagos,
           SUM(CASE WHEN status = 'criado' THEN 1 ELSE 0 END) AS abandonados,
           SUM(CASE WHEN status = 'pago' THEN total_cent ELSE 0 END) AS faturado_cent
           FROM pedidos WHERE criado_em >= ?`,
      ).bind(desde),
    ]);

    const brl = (c: unknown) => `R$ ${((Number(c) || 0) / 100).toFixed(2).replace('.', ',')}`;
    const t = (totais.results[0] ?? {}) as Record<string, number>;
    const pagos = Number(t.pagos) || 0;
    const abandonados = Number(t.abandonados) || 0;
    return json({
      desde,
      resumo: {
        pedidos_pagos: pagos,
        pagamentos_abandonados: abandonados,
        faturado: brl(t.faturado_cent),
        taxa_de_fechamento: pagos + abandonados ? `${Math.round((pagos * 100) / (pagos + abandonados))}%` : '—',
      },
      // Quanto cada banda vendeu, pro repasse.
      por_banda: bandas.results.map((r: unknown) => {
        const x = r as Record<string, unknown>;
        return { banda: x.banda, pecas: x.pecas, vendido: brl(x.bruto_cent) };
      }),
      // Qual vídeo ou link trouxe a venda.
      por_origem: origens.results.map((r: unknown) => {
        const x = r as Record<string, unknown>;
        return { origem: x.origem, pedidos: x.pedidos, total: brl(x.total_cent) };
      }),
    });
  } catch (e) {
    return json({ erro: 'Não deu pra ler o banco.', detalhe: String(e).slice(0, 200) }, 500);
  }
}
