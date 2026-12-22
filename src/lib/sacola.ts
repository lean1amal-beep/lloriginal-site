/**
 * SACOLA (lado do navegador)
 * Guarda as estampas escolhidas no próprio navegador do cliente (localStorage)
 * e monta UMA mensagem de WhatsApp com tudo. Não tem pagamento no site:
 * o atendimento continua humano, no WhatsApp.
 *
 * Combo: 2 peças da mesma faixa de preço (ex.: 2 Básicas) saem pelo preço de combo,
 * mesmo com estampas diferentes.
 */
export type ItemSacola = {
  id: string; // id da estampa
  nome: string;
  imagem: string;
  mod: string; // id da modelagem
  modNome: string;
  tam: string;
  qtd: number;
  preco: number | null; // unidade (null = sob consulta)
  combo: number | null; // preço de 2 peças da mesma faixa
  faixa: string | null; // 'basica' | 'oversized' | null (null com preço = preço fechado)
  /** Slug da banda, quando a peça é merch. Merch tem preço fechado: sem combo e sem 10%. */
  banda?: string;
  /** Nome da banda pra mostrar na sacola e no pagamento. */
  bandaNome?: string;
};

const CHAVE = 'll-sacola-v1';

export function lerSacola(): ItemSacola[] {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE) || '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export function salvarSacola(itens: ItemSacola[]) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(itens));
  } catch {
    /* navegador sem armazenamento: a sacola vale só nesta página */
  }
  document.dispatchEvent(new CustomEvent('sacola', { detail: itens }));
  atualizarContador(itens);
}

export function adicionarItem(novo: ItemSacola): ItemSacola[] {
  const itens = lerSacola();
  const igual = itens.find(
    (i) => i.id === novo.id && i.mod === novo.mod && i.tam === novo.tam && i.banda === novo.banda,
  );
  if (igual) igual.qtd = Math.min(99, igual.qtd + novo.qtd);
  else itens.push(novo);
  salvarSacola(itens);
  return itens;
}

export const contarPecas = (itens: ItemSacola[]) => itens.reduce((n, i) => n + i.qtd, 0);

export function atualizarContador(itens = lerSacola()) {
  const n = contarPecas(itens);
  document.querySelectorAll<HTMLElement>('[data-sacola-n]').forEach((el) => {
    el.textContent = String(n);
    el.hidden = n === 0;
  });
  document.querySelectorAll<HTMLElement>('[data-sacola-link]').forEach((el) => {
    el.setAttribute('aria-label', n ? `Sacola, ${n} ${n === 1 ? 'peça' : 'peças'}` : 'Sacola vazia');
  });
}

/** Cupom já conferido pelo servidor. O navegador nunca decide se ele vale. */
export type CupomAplicado = {
  codigo: string;
  tipo: 'percent' | 'fixo' | 'frete';
  valor: number;
  descricao: string;
};

export type Resumo = {
  faixas: { faixa: string; nome: string; pecas: number; unidade: number; combo: number; valor: number; semCombo: number }[];
  /** Merch de banda: preço fechado, fora do combo e fora dos cupons. */
  fixos: ItemSacola[];
  fixosTotal: number;
  consulta: ItemSacola[];
  bruto: number; // já com combo
  semCombo: number; // tudo no preço de unidade
  desconto: number; // do cupom, só sobre as estampas LL
  cupom: CupomAplicado | null;
  freteGratis: boolean;
  total: number;
  /** Dica pra fechar combo, ex.: "Adicione mais 1 Básica e leve 2 por R$ 150,00". */
  dica: string | null;
};

/** Nome de cada faixa de preço (ver FAIXA_PRECO em config.ts). */
export const NOME_FAIXA: Record<string, string> = { basica: 'Básica, Baby look ou Infantil', oversized: 'Oversized' };
export const pecas = (n: number) => `${n} ${n > 1 ? 'peças' : 'peça'}`;
export const fmt = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export function resumir(itens: ItemSacola[], cupom: CupomAplicado | null = null): Resumo {
  const mapa = new Map<string, { pecas: number; unidade: number; combo: number }>();
  const consulta: ItemSacola[] = [];
  const fixos: ItemSacola[] = [];
  for (const i of itens) {
    if (i.preco == null) { consulta.push(i); continue; }
    // Preço fechado (merch de banda): entra no total, mas fora do combo e do desconto.
    if (!i.faixa) { fixos.push(i); continue; }
    const f = mapa.get(i.faixa) ?? { pecas: 0, unidade: i.preco, combo: i.combo ?? i.preco * 2 };
    f.pecas += i.qtd;
    mapa.set(i.faixa, f);
  }
  const fixosTotal = fixos.reduce((s, i) => s + i.preco! * i.qtd, 0);
  const faixas = [...mapa].map(([faixa, f]) => ({
    faixa,
    nome: NOME_FAIXA[faixa] ?? faixa,
    ...f,
    valor: Math.floor(f.pecas / 2) * f.combo + (f.pecas % 2) * f.unidade,
    semCombo: f.pecas * f.unidade,
  }));
  const brutoFaixas = faixas.reduce((s, f) => s + f.valor, 0);
  const bruto = brutoFaixas + fixosTotal;
  const semCombo = faixas.reduce((s, f) => s + f.semCombo, 0) + fixosTotal;
  // O cupom cai só nas estampas LL. Merch de banda tem preço fechado, porque é
  // por aquele valor que o repasse pra banda é acertado.
  let desconto = 0;
  if (cupom?.tipo === 'percent') desconto = Math.round(brutoFaixas * cupom.valor) / 100;
  if (cupom?.tipo === 'fixo') desconto = Math.min(cupom.valor, brutoFaixas);
  const impar = faixas.find((f) => f.pecas % 2 === 1);
  const dica = impar ? `Adicione mais 1 peça ${impar.nome}, de qualquer estampa, e leve as 2 por ${fmt(impar.combo)}.` : null;
  return {
    faixas, fixos, fixosTotal, consulta, bruto, semCombo, desconto,
    cupom, freteGratis: cupom?.tipo === 'frete',
    total: bruto - desconto, dica,
  };
}
