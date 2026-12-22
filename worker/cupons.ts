/**
 * CUPONS
 * ------
 * Esta lista fica SÓ no servidor: ela é importada pelo worker, nunca por uma
 * página. Se você importar este arquivo numa página do site, a lista inteira
 * vai parar no JavaScript que o cliente baixa, e qualquer pessoa vê todos os
 * códigos. Não faça isso.
 *
 * Pra criar um cupom, é só acrescentar um bloco aqui e publicar.
 *
 *   tipo 'percent' → valor é a porcentagem (10 = 10% off)
 *   tipo 'fixo'    → valor é em reais (20 = R$ 20,00 off)
 *   tipo 'frete'   → frete grátis; `valor` é ignorado
 *
 * O desconto cai só nas estampas da LL. Merch de banda tem preço fechado e
 * fica de fora, porque é por aquele valor que o repasse pra banda é acertado.
 */
export type TipoCupom = 'percent' | 'fixo' | 'frete';

export type Cupom = {
  /** Sempre em MAIÚSCULAS, sem espaço nem acento. É assim que o cliente digita. */
  codigo: string;
  tipo: TipoCupom;
  valor: number;
  /** Frase curta que aparece na sacola quando o cupom entra. */
  descricao: string;
  ativo: boolean;
  /** Último dia em que vale, no formato AAAA-MM-DD. Sem isso, não vence. */
  validade?: string;
  /** Valor mínimo em estampas LL pra poder usar. */
  minimo?: number;
};

export const CUPONS: Cupom[] = [
  {
    codigo: 'INDICA10',
    tipo: 'percent',
    valor: 10,
    descricao: '10% off de indicação',
    ativo: true,
  },
  {
    codigo: 'VOLTA15',
    tipo: 'percent',
    valor: 15,
    descricao: '15% off de quem já comprou',
    ativo: true,
  },
  {
    codigo: 'FRETEGRATIS',
    tipo: 'frete',
    valor: 0,
    descricao: 'Frete grátis',
    ativo: true,
    minimo: 150,
  },
];

export type ChecagemCupom =
  | { ok: true; cupom: Cupom }
  | { ok: false; erro: string };

/**
 * Confere um código. `subtotal` é o valor das estampas LL (sem merch e sem
 * frete), que é a base do desconto e do valor mínimo.
 */
export function conferirCupom(codigo: string, subtotal: number, hoje = new Date()): ChecagemCupom {
  const limpo = String(codigo || '').trim().toUpperCase();
  if (!limpo) return { ok: false, erro: 'Digite o código do cupom.' };

  const c = CUPONS.find((x) => x.codigo === limpo);
  if (!c || !c.ativo) return { ok: false, erro: 'Esse cupom não existe ou não está mais valendo.' };

  if (c.validade) {
    // Compara só a data, no fuso de Brasília, pra o cupom valer o dia inteiro.
    const hojeBR = new Date(hoje.getTime() - 3 * 3600 * 1000).toISOString().slice(0, 10);
    if (hojeBR > c.validade) return { ok: false, erro: 'Esse cupom venceu.' };
  }

  if (subtotal <= 0) {
    return { ok: false, erro: 'Cupom vale só nas estampas da LL. Merch de banda tem preço fechado.' };
  }
  if (c.minimo && subtotal < c.minimo) {
    const falta = c.minimo.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    return { ok: false, erro: `Esse cupom vale a partir de ${falta} em estampas.` };
  }
  return { ok: true, cupom: c };
}
