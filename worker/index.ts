/**
 * Worker do site LL Original no Cloudflare.
 * - www.* → redireciona pro domínio sem www
 * - /api/frete     → cotação de frete (worker/frete.ts)
 * - /api/cupom     → confere um código de cupom (worker/cupons.ts)
 * - /api/checkout  → cria o link de pagamento na InfinitePay (worker/checkout.ts)
 * - /api/pagamento → confere se o pedido foi pago (worker/checkout.ts)
 * - /api/relatorio → o que foi vendido, por banda e por origem (worker/pedidos.ts)
 * - /api/aviso     → webhook da InfinitePay: avisa no celular quando vende (worker/aviso.ts)
 * - todo o resto → arquivos estáticos gerados pelo Astro em dist/
 */
import { cotarFrete } from './frete';
import { criarCheckout, conferirPagamento, checarCupom, type Env as EnvCheckout } from './checkout';
import { relatorio } from './pedidos';
import { receberAviso, type EnvAviso } from './aviso';

type Env = EnvCheckout & EnvAviso & { ASSETS: { fetch: (req: Request) => Promise<Response> } };

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    // www.lloriginal.com.br → lloriginal.com.br (um endereço só, melhor pro Google)
    if (url.hostname.startsWith('www.')) {
      url.hostname = url.hostname.slice(4);
      return Response.redirect(url.toString(), 301);
    }
    const rota = url.pathname.replace(/\/$/, '');

    if (rota === '/api/frete') {
      if (request.method !== 'GET') return new Response('Método não permitido', { status: 405 });
      return cotarFrete(request, env);
    }
    if (rota === '/api/cupom') {
      if (request.method !== 'GET') return new Response('Método não permitido', { status: 405 });
      return checarCupom(request);
    }
    if (rota === '/api/checkout') {
      if (request.method !== 'POST') return new Response('Método não permitido', { status: 405 });
      return criarCheckout(request, env);
    }
    if (rota === '/api/pagamento') {
      if (request.method !== 'GET') return new Response('Método não permitido', { status: 405 });
      return conferirPagamento(request, env);
    }
    if (rota === '/api/aviso') {
      if (request.method !== 'POST') return new Response('Método não permitido', { status: 405 });
      return receberAviso(request, env);
    }
    if (rota === '/api/relatorio') {
      if (request.method !== 'GET') return new Response('Método não permitido', { status: 405 });
      return relatorio(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
