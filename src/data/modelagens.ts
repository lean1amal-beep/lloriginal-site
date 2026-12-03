/**
 * MODELAGENS (fornecedor: Zimm Brasil, catálogo 2026)
 *
 * - preco: referência; o preço das estampas LL vem de PRECO_PROPRIA/FAIXA_PRECO (config.ts).
 *   null = "sob consulta".
 * - ativa: false esconde a modelagem do site inteiro.
 * - medidas: em cm. Deixe [] enquanto não tiver a tabela; o guia mostra
 *   "peça a tabela no WhatsApp" no lugar.
 */

export type Medida = { tamanho: string; largura?: number; comprimento?: number };

export type Modelagem = {
  id: 'basica' | 'oversized' | 'babylook' | 'plussize' | 'infantil';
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
    grade: ['P', 'M', 'G', 'GG'],
    composicao: '100% algodão, fio 30.1, 150 g',
    preco: 80,
    ativa: true,
    medidas: [], // TODO: preencher com a tabela Zimm 2026 (largura x comprimento)
  },
  {
    id: 'oversized',
    nome: 'Oversized',
    grade: ['P', 'M', 'G', 'GG'],
    composicao: 'Suedine, 240 g',
    preco: 90,
    ativa: true,
    medidas: [], // TODO: tabela da linha SUEDINE (não usar a da Over Americana)
    nota: 'Caimento largo e ombro caído. Linha Suedine, sem G1.',
  },
  {
    id: 'babylook',
    nome: 'Baby look',
    grade: ['P', 'M', 'G', 'GG'],
    composicao: '100% algodão, fio 30.1',
    preco: 80,
    ativa: true,
    medidas: [],
  },
  {
    id: 'plussize',
    nome: 'Plus Size',
    grade: ['G1', 'G2', 'G3'],
    composicao: '100% algodão, fio 30.1',
    preco: null,
    ativa: true, // pendente: confirmar se fica na linha
    medidas: [],
  },
  {
    id: 'infantil',
    nome: 'Infantil',
    grade: ['2', '4', '6', '8', '10', '12', '14'],
    composicao: '100% algodão, fio 30.1',
    preco: 80,
    ativa: true,
    medidas: [
      { tamanho: '2', largura: 32 },
      { tamanho: '4', largura: 34 },
      { tamanho: '6', largura: 36 },
      { tamanho: '8', largura: 38 },
      { tamanho: '10', largura: 40 }, // catálogo diz 48 (erro de impressão). Confirmar com a Zimm.
      { tamanho: '12', largura: 42 },
      { tamanho: '14', largura: 44 },
    ],
  },
];

export const modelagensAtivas = MODELAGENS.filter((m) => m.ativa);
export const modelagem = (id: Modelagem['id']) => MODELAGENS.find((m) => m.id === id)!;
