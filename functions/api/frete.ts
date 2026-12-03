/**
 * Cloudflare Pages Function: GET /api/frete?cep=01001000&qtd=2
 * Cota o frete no Melhor Envio e devolve as opções mais baratas.
 *
 * Variáveis no Cloudflare Pages (Settings → Variables and Secrets):
 *   MELHOR_ENVIO_TOKEN    (Secret)  token gerado no painel do Melhor Envio
 *   MELHOR_ENVIO_SANDBOX  (opcional) "1" para usar o ambiente de testes
 */
import { FRETE, CONDICOES, SITE } from '../../src/config';

type Env = { MELHOR_ENVIO_TOKEN?: string; MELHOR_ENVIO_SANDBOX?: string };
type Ctx = { request: Request; env: Env };

type CotacaoME = {
  id: number;
  name: string;
  price?: string;
  custom_price?: string;
  delivery_time?: number;
  custom_delivery_time?: number;
  error?: string;
  company?: { name?: string };
};

export type OpcaoFrete = { servico: string; preco: number | null; texto?: string; prazoDias?: number };

const json = (dados: unknown, status = 200) =>
  new Response(JSON.stringify(dados), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': status === 200 ? 'public, max-age=600' : 'no-store' },
  });

export const onRequestGet = async ({ request, env }: Ctx) => {
  const url = new URL(request.url);
  const cep = (url.searchParams.get('cep') || '').replace(/\D/g, '');
  const qtd = Math.min(20, Math.max(1, parseInt(url.searchParams.get('qtd') || '1') || 1));
  if (cep.length !== 8) return json({ erro: 'CEP inválido' }, 400);

  const opcoes: OpcaoFrete[] = [];
  const n = Number(cep);
  if (n >= FRETE.rio.de && n <= FRETE.rio.ate) {
    opcoes.push({ servico: FRETE.rio.rotulo, preco: null, texto: FRETE.rio.texto });
  }

  const origem = FRETE.cepOrigem.replace(/\D/g, '');
  if (!env.MELHOR_ENVIO_TOKEN || origem.length !== 8) {
    // Sem integração configurada: devolve só o que dá pra informar sem cotação.
    return json({ opcoes, producaoDiasUteis: CONDICOES.prazoDiasUteis, configurado: false });
  }

  const base = env.MELHOR_ENVIO_SANDBOX === '1' ? 'https://sandbox.melhorenvio.com.br' : 'https://melhorenvio.com.br';
  const p = FRETE.pacote;
  try {
    const r = await fetch(`${base}/api/v2/me/shipment/calculate`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.MELHOR_ENVIO_TOKEN}`,
        'User-Agent': `${SITE.nome} (${SITE.email})`,
      },
      body: JSON.stringify({
        from: { postal_code: origem },
        to: { postal_code: cep },
        package: {
          weight: +(p.pesoKg * qtd).toFixed(3),
          width: p.larguraCm,
          length: p.comprimentoCm,
          height: Math.min(100, p.alturaCm * qtd),
        },
        options: { receipt: false, own_hand: false },
      }),
    });
    if (!r.ok) return json({ opcoes, producaoDiasUteis: CONDICOES.prazoDiasUteis, erro: 'cotacao_indisponivel' }, 502);
    const lista = (await r.json()) as CotacaoME[];
    const cotacoes = lista
      .filter((c) => !c.error && (c.custom_price ?? c.price))
      .map((c) => ({
        servico: [c.company?.name, c.name].filter(Boolean).join(' '),
        preco: Number(c.custom_price ?? c.price),
        prazoDias: c.custom_delivery_time ?? c.delivery_time,
      }))
      .sort((a, b) => a.preco - b.preco)
      .slice(0, FRETE.maxOpcoes);
    return json({ opcoes: [...opcoes, ...cotacoes], producaoDiasUteis: CONDICOES.prazoDiasUteis, configurado: true });
  } catch {
    return json({ opcoes, producaoDiasUteis: CONDICOES.prazoDiasUteis, erro: 'cotacao_indisponivel' }, 502);
  }
};
