/**
 * MERCHS OFICIAIS (merch de banda)
 * --------------------------------
 * Cada banda tem uma página própria em /merch/<slug>/, que ela manda pros fãs.
 * A venda é da LL: o pagamento cai direto na conta da LL e o repasse pra banda
 * é acertado por fora.
 *
 * Pra colocar uma banda no ar:
 *   1. Fotos em public/merch/<slug>/costas.webp e frente.webp (retrato 4x5,
 *      de preferência 900px de largura ou mais).
 *   2. Preencha o bloco da banda abaixo e marque `ativa: true`.
 *
 * `ativa: false` deixa a banda cadastrada mas fora do site (nem página, nem
 * lista, nem sitemap). É o estado de quem ainda não mandou foto.
 *
 * PREÇO: merch usa a tabela normal da LL (PRECO_PROPRIA, em config.ts), mas com
 * preço FECHADO: não entra no combo de 2 peças nem em cupom de desconto.
 * Então aqui você não cadastra preço nenhum, só quais modelagens a peça tem.
 */
import { MODELAGENS, type Modelagem } from './modelagens';

export type ModelagemId = Modelagem['id'];

export type ProdutoBanda = {
  /** Único dentro da banda. Vai junto na sacola e no pedido. */
  id: string;
  nome: string;
  descricao: string;
  /** Foto principal: normalmente as costas, que é onde está a arte grande. */
  imagem: string;
  alt: string;
  /** Segunda foto, normalmente a frente. Opcional. */
  imagemFrente?: string;
  altFrente?: string;
  /**
   * Fotos por modelagem. Quando a pessoa troca de modelagem na página, a foto
   * troca junto. A modelagem que não estiver aqui usa `imagem` e `imagemFrente`.
   */
  fotos?: Partial<Record<ModelagemId, { frente: string; costas: string }>>;
  /** Fotos com modelo, por modelagem. Aparecem embaixo do mockup. Opcional. */
  noCorpo?: Partial<Record<ModelagemId, { frente: string; costas: string }>>;
  /**
   * Por qual lado a página abre. 'frente' é o padrão e é o certo quando a foto
   * tem modelo. Ponha 'costas' enquanto a banda só tiver mockup de camisa
   * solta, senão a página abre numa peça quase lisa e some no fundo preto.
   */
  abrirPor?: 'frente' | 'costas';
  /** Quais modelagens essa peça tem. A primeira é a que aparece marcada. */
  modelagens: ModelagemId[];
  esgotado?: boolean;
};

export type Banda = {
  slug: string;
  nome: string;
  ativa: boolean;
  /**
   * Apresentação da banda, no topo da página dela. Tudo opcional: o que não
   * estiver preenchido não aparece. Só entra texto aprovado pelo Leandro.
   */
  sobre?: {
    /** Uma linha: estilo e cidade. */
    linha?: string;
    /** Duas ou três frases curtas. */
    texto?: string;
    foto?: { src: string; alt: string; foco?: string; credito?: string };
    instagram?: string;
    spotify?: string;
  };
  produtos: ProdutoBanda[];
};

const GRADE: ModelagemId[] = ['oversized', 'basica', 'babylook'];

/** Mockup no cabide, padrão da loja: /merch/<slug>/mockup-<modelagem>-<lado>.webp */
const mockups = (slug: string): ProdutoBanda['fotos'] =>
  Object.fromEntries(GRADE.map((m) => [m, {
    frente: `/merch/${slug}/mockup-${m}-frente.webp`,
    costas: `/merch/${slug}/mockup-${m}-costas.webp`,
  }]));

export const BANDAS: Banda[] = [
  {
    slug: 'trust',
    nome: 'Trust',
    ativa: true,
    produtos: [
      {
        id: 'grafite',
        nome: 'Camisa oficial Trust',
        descricao:
          'Preta estonada, com o símbolo da banda no peito e o grafite grande nas costas. Estampa em DTF.',
        imagem: '/merch/trust/mockup-oversized-costas.webp',
        alt: 'Costas da camisa preta estonada da Trust, com o nome da banda em grafite branco e coroas',
        imagemFrente: '/merch/trust/mockup-oversized-frente.webp',
        altFrente: 'Frente da camisa preta estonada da Trust, com o símbolo da banda no peito',
        fotos: mockups('trust'),
        noCorpo: {
          oversized: { frente: '/merch/trust/oversized-frente.webp', costas: '/merch/trust/oversized-costas.webp' },
          basica: { frente: '/merch/trust/basica-frente.webp', costas: '/merch/trust/basica-costas.webp' },
          babylook: { frente: '/merch/trust/babylook-frente.webp', costas: '/merch/trust/babylook-costas.webp' },
        },
        modelagens: GRADE,
      },
    ],
  },
  {
    slug: 'angst',
    nome: 'Angst',
    ativa: true,
    produtos: [
      {
        id: 'anjo',
        nome: 'Camisa oficial Angst',
        descricao:
          'Preta, com o logo da banda no peito e a pintura do anjo grande nas costas. Estampa em DTF.',
        fotos: mockups('angst'),
        imagem: '/merch/angst/mockup-oversized-costas.webp',
        alt: 'Costas da camisa preta da Angst, com a pintura colorida do anjo e frase em letra gótica',
        imagemFrente: '/merch/angst/mockup-oversized-frente.webp',
        altFrente: 'Frente da camisa preta da Angst, com o logo branco da banda no peito',
        modelagens: GRADE,
      },
    ],
  },
  {
    slug: 'spell-garden',
    nome: 'Spell Garden',
    ativa: true,
    produtos: [
      {
        id: 'bode',
        nome: 'Camisa oficial Spell Garden',
        descricao:
          'Preta, com o nome da banda no peito e o bode grande nas costas. Estampa em DTF.',
        fotos: mockups('spell-garden'),
        imagem: '/merch/spell-garden/mockup-oversized-costas.webp',
        alt: 'Costas da camisa preta da Spell Garden, com o bode e o nome da banda em branco',
        imagemFrente: '/merch/spell-garden/mockup-oversized-frente.webp',
        altFrente: 'Frente da camisa preta da Spell Garden, com o nome da banda no peito',
        modelagens: GRADE,
      },
    ],
  },
  {
    slug: 'setfire',
    nome: 'SetFire',
    ativa: false, // falta a foto da camisa
    produtos: [],
  },
];

/** Só entram no site bandas ativas E com pelo menos uma peça cadastrada. */
export const bandasAtivas = BANDAS.filter((b) => b.ativa && b.produtos.length > 0);

export const bandaPorSlug = (slug: string) => bandasAtivas.find((b) => b.slug === slug);

export const produtoDaBanda = (slug: string, id: string) =>
  bandaPorSlug(slug)?.produtos.find((p) => p.id === id);

/** Modelagens de um produto, já com nome e grade, na ordem cadastrada. */
export const modelagensDoProduto = (p: ProdutoBanda) =>
  p.modelagens.map((id) => MODELAGENS.find((m) => m.id === id && m.ativa)).filter((m): m is Modelagem => !!m);
