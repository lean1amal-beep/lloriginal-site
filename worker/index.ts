/**
 * Worker do site LL Original no Cloudflare.
 * - /api/frete → cotação de frete (worker/frete.ts)
 * - todo o resto → arquivos estáticos gerados pelo Astro em dist/
 */
import { cotarFrete, type Env as EnvFrete } from './frete';

type Env = EnvFrete & { ASSETS: { fetch: (req: Request) => Promise<Response> } };

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/api/frete' || url.pathname === '/api/frete/') {
      if (request.method !== 'GET') return new Response('Método não permitido', { status: 405 });
      return cotarFrete(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
