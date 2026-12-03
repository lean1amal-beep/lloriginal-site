/**
 * MODELAGENS (fornecedor: Zimm Brasil, catálogo 2026)
 *
 * - preco: referência; o preço das estampas LL vem de PRECO_PROPRIA/FAIXA_PRECO (config.ts).
 *   null = "sob consulta".
 * - ativa: false esconde a modelagem do site inteiro.
 * - medidas: em cm, do catálogo Zimm 2026 (largura = tórax, de axila a axila).
 *   Deixe [] enquanto não tiver a tabela; o guia mostra "peça a tabela no WhatsApp".
 */

/** Medidas em cm. Campo ausente = a Zimm não informa esse tamanho; o guia mostra "consultar". */
export type Medida = { tamanho: string; largura?: number; comprimento?: number; manga?: number };

export type Modelagem = {
  id: 'basica' | 'oversized' | 'babylook' | 'infantil';
  nome: string;
  grade: string[];
  composicao: string;
  preco: number | null;
  ativa: boolean;
  medidas: Medida[];
  nota?: string;
};

export const MODELAGENS: Modelagem[] = [
  {
    id: 'basica',
    nome: 'Básica',
    grade: ['P', 'M', 'G', 'GG', 'G1', 'G2', 'G3'],
    composicao: '100% algodão, fio 30.1, 150 g',
    preco: 80,
    ativa: true,
    medidas: [
      { tamanho: 'P', largura: 50, comprimento: 66, manga: 19 },
      { tamanho: 'M', largura: 53, comprimento: 68, manga: 20 },
      { tamanho: 'G', largura: 56, comprimento: 70, manga: 21 },
      { tamanho: 'GG', largura: 59, comprimento: 72, manga: 22 },
      { tamanho: 'G1', largura: 59, comprimento: 75, manga: 22 },
      { tamanho: 'G2', largura: 62, comprimento: 77, manga: 23 },
      { tamanho: 'G3', largura: 66, comprimento: 79, manga: 24 },
    ], // P–GG: Básica Padrão; G1–G3: Plus Size Zimm
  },
  {
    id: 'oversized',
    nome: 'Oversized',
    grade: ['P', 'M', 'G', 'GG', 'G1', 'G2', 'G3'],
    composicao: 'Suedine, 240 g',
    preco: 90,
    ativa: true,
    medidas: [
      { tamanho: 'P', largura: 52, comprimento: 71, manga: 24 },
      { tamanho: 'M', largura: 55, comprimento: 73, manga: 25 },
      { tamanho: 'G', largura: 58, comprimento: 75, manga: 26 },
      { tamanho: 'GG', largura: 61, comprimento: 77, manga: 27 },
      { tamanho: 'G1', largura: 64, comprimento: 80, manga: 28 },
      { tamanho: 'G2', largura: 67, comprimento: 82, manga: 29 },
      { tamanho: 'G3', largura: 70, comprimento: 84, manga: 30 },
    ], // P–GG: Over Suedine; G1: Over Americana; G2/G3: estimados pela progressão (+3 largura, +2 comprimento, +1 manga)
    nota: 'Caimento largo e ombro caído. Linha Suedine.',
  },
  {
    id: 'babylook',
    nome: 'Baby look',
    grade: ['P', 'M', 'G', 'GG', 'G1', 'G2', 'G3'],
    composicao: '100% algodão, fio 30.1',
    preco: 80,
    ativa: true,
    medidas: [
      { tamanho: 'P', largura: 44, comprimento: 60, manga: 13 },
      { tamanho: 'M', largura: 48, comprimento: 62, manga: 14 },
      { tamanho: 'G', largura: 52, comprimento: 64, manga: 15 },
      { tamanho: 'GG', largura: 53, comprimento: 66, manga: 16 },
      { tamanho: 'G1' },
      { tamanho: 'G2' },
      { tamanho: 'G3' },
    ], // Camiseta Feminina Zimm (catálogo não traz G1–G3)
  },
  {
    id: 'infantil',
    nome: 'Infantil',
    grade: ['2', '4', '6', '8', '10', '12', '14'],
    composicao: '100% algodão, fio 30.1',
    preco: 80,
    ativa: true,
    medidas: [
      { tamanho: '2', largura: 32, comprimento: 43, manga: 11 },
      { tamanho: '4', largura: 34, comprimento: 46, manga: 11.5 },
      { tamanho: '6', largura: 36, comprimento: 49, manga: 12 },
      { tamanho: '8', largura: 38, comprimento: 52, manga: 12.5 },
      { tamanho: '10', largura: 40, comprimento: 55, manga: 13 },
      { tamanho: '12', largura: 42, comprimento: 58, manga: 13.5 },
      { tamanho: '14', largura: 44, comprimento: 61, manga: 14 },
    ], // tamanho 10: catálogo diz 48 de largura (erro de impressão; a sequência é 32→44)
  },
];

export const modelagensAtivas = MODELAGENS.filter((m) => m.ativa);
export const modelagem = (id: Modelagem['id']) => MODELAGENS.find((m) => m.id === id)!;
