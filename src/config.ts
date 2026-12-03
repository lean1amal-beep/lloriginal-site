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
  { min: 1, max: 4, rotulo: '1 a 4 peças', basica: 80, oversized: 90 },
  { min: 5, max: 9, rotulo: '5 a 9 peças', basica: 65, oversized: 85 },
  { min: 10, max: Infinity, rotulo: '10 peças ou mais', basica: 55, oversized: 75 },
];

export const CONDICOES = {
  prazoDiasUteis: 10,
  /** Desconto na primeira compra de estampa LL (%). Não vale pra personalizada; acumula com o combo. */
  descontoPrimeiraCompra: 10,
  parcelamentoCorte: 150, // acima disso: 3x sem juros
  parcelasSemJuros: 3,
  trocaDias: 7,
  entregaRio: 'Uber Moto (cerca de R$ 15, varia com a distância) ou entrega em mãos',
  entregaFora: 'Correios',
};

export const brl = (v: number) =>
  v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2 });
