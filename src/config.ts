/**
 * CONFIGURAÇÃO GERAL DA LL ORIGINAL
 * ---------------------------------
 * Tudo o que muda com frequência (WhatsApp, preços, condições) fica aqui.
 * Altere o valor, rode o build e publique. O site inteiro se atualiza.
 */

export const SITE = {
  nome: 'LL Original',
  url: 'https://lloriginal.com.br',
  descricao:
    'Camiseta pra quem ama a música. Estampas prontas ou personalizadas, do jeito que você imaginou. Merch pra banda, DJ e artista, a partir de 1 peça, no Rio de Janeiro.',
  // ATENÇÃO: trocar pelo número novo da Nio quando estiver ativo (só dígitos, com 55 + DDD).
  whatsapp: '5521967152172',
  whatsappExibicao: '(21) 96715-2172',
  email: 'lloriginaloficial@gmail.com',
  instagram: 'uselloriginal',
  instagramFundador: 'djdrinn',
  cidade: 'Rio de Janeiro',
  /**
   * Cloudflare Web Analytics: de graça, sem cookie, sem aviso de privacidade.
   * Pra ligar: dash.cloudflare.com → Analytics & Logs → Web Analytics →
   * Add a site → lloriginal.com.br. Ele mostra um trecho de código com
   * "token": "abc123...". Cole SÓ esse token aqui dentro das aspas.
   * Vazio = nenhuma medição é carregada.
   */
  analyticsToken: '',
};

/** Preço de peça própria (estampa LL), por faixa. Combo: 2 peças da mesma faixa, pode misturar estampas. */
export const PRECO_PROPRIA = {
  basica: { unidade: 80, combo2: 150 },
  oversized: { unidade: 90, combo2: 170 },
};

/** Qual faixa de preço cada modelagem usa nas estampas LL. Fora daqui = sob consulta. */
export const FAIXA_PRECO: Partial<Record<string, keyof typeof PRECO_PROPRIA>> = {
  basica: 'basica',
  babylook: 'basica',
  infantil: 'basica',
  oversized: 'oversized',
};

/** Encomenda personalizada: preço por peça, por faixa de quantidade. */
export const FAIXAS_ENCOMENDA = [
  { min: 1, max: 4, rotulo: '1 a 4 peças', basica: 70, oversized: 80 },
  { min: 5, max: 9, rotulo: '5 a 9 peças', basica: 65, oversized: 75 },
  { min: 10, max: 19, rotulo: '10 a 19 peças', basica: 60, oversized: 70 },
  { min: 20, max: Infinity, rotulo: '20 peças ou mais', basica: 55, oversized: 65 },
];

export const CONDICOES = {
  prazoDiasUteis: 10,
  /**
   * Desconto agora é SÓ por cupom (ver worker/cupons.ts). O 10% aberto pra todo
   * mundo saiu: era dado a quem já ia comprar e deixava o cupom de indicação
   * sem valor nenhum, porque a pessoa indicada já teria o mesmo desconto.
   */
  parcelamentoCorte: 150, // acima disso: 3x sem juros
  parcelasSemJuros: 3,
  trocaDias: 7,
  entregaRio: 'Uber Moto (cerca de R$ 15, varia com a distância) ou entrega em mãos',
  entregaFora: 'Correios',
};

/**
 * FRETE (calculadora de CEP na página da estampa)
 * A cotação vem do Melhor Envio. O token NÃO fica aqui: vai no Cloudflare Pages,
 * em Settings → Variables and Secrets, com o nome MELHOR_ENVIO_TOKEN (tipo Secret).
 */
export const FRETE = {
  cepOrigem: '21221270',
  /** Pacote de UMA camiseta dobrada. Para mais peças, multiplica peso e altura. */
  pacote: { pesoKg: 0.3, larguraCm: 20, comprimentoCm: 25, alturaCm: 5 },
  /** Quantas opções mostrar (as mais baratas). */
  maxOpcoes: 3,
  /** CEPs da cidade do Rio (entrega por Uber Moto). */
  rio: { de: 20000000, ate: 23799999, rotulo: 'Uber Moto (Rio)', texto: 'cerca de R$ 15', obs: 'varia com a distância' },
};

export const brl = (v: number) =>
  v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2 });

/**
 * PRAZO DE NATAL (estampas LL). Some sozinho do site depois da data `ate` (horário de Brasília).
 * Pra desligar antes: `PRAZO_NATAL = null`.
 */
export const PRAZO_NATAL: { ate: string; curto: string; longo: string } | null = {
  ate: '2026-12-10',
  curto: 'Peça até 10/12 e receba antes do Natal',
  longo: 'Estampas LL pedidas até 10/12 chegam antes do Natal. Compromisso nosso.',
};
