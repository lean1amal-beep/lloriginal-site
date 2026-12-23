/**
 * CATÁLOGO DE ESTAMPAS LL
 * -----------------------
 * Pra adicionar uma estampa nova:
 *   1. Coloque a foto (quadrada, fundo neutro) em public/produtos/<id>.webp (ou .jpg)
 *   2. Copie um bloco abaixo, troque id, nome, descrição e as tags.
 *   3. As tags precisam existir em src/data/taxonomia.ts.
 *
 * - linha 'estampa': preço vem de PRECO_PROPRIA (config.ts), cliente escolhe a modelagem.
 * - linha 'macacao': preço fixo em `preco`.
 * - fotoModelagem: qual modelagem aparece na foto (o cliente pode pedir em outra).
 * - destaque: aparece na página inicial.
 * - novidade: ganha selo "novo".
 * - fotoLegenda: use quando a imagem for foto real em vez de mockup.
 */

export type Estampa = {
  id: string;
  nome: string;
  descricao: string;
  imagem: string;
  linha: 'estampa' | 'macacao';
  cor: 'preta' | 'branca' | 'vermelha' | 'cinza' | 'marrom';
  /** Legenda da foto quando não é mockup (ex.: foto real de cliente). */
  fotoLegenda?: string;
  fotoModelagem?: 'basica' | 'oversized';
  preco?: number;
  generos: string[];
  temas: string[];
  publicos: string[];
  destaque?: boolean;
  novidade?: boolean;
};

const img = (id: string) => `/produtos/${id}.webp`;

/**
 * Mockup só da camisa, no corte de cada modelagem. A oversized é a própria
 * `imagem` da estampa; as outras ficam em /mockups/<estampa>-<modelagem>.webp.
 */
export const mockup = (e: Estampa, modelagem: string) =>
  e.linha === 'macacao' || modelagem === 'oversized' ? e.imagem : `/mockups/${e.id}-${modelagem}.webp`;

/** Foto da camisa no corpo, uma por modelagem: /modelos/<estampa>-<modelagem>.webp (só camisas). */
export const fotoModelo = (e: Estampa, modelagem: string) => `/modelos/${e.id}-${modelagem}.webp`;

export const ESTAMPAS: Estampa[] = [
  {
    id: 'camisa-technics',
    nome: 'Technics',
    descricao: 'O logo dos toca-discos que fizeram a história do DJ, em branco sobre camisa marrom. A mesma que o DJ Brinquinho usa no Baile do Brinquinho.',
    imagem: img('camisa-technics'),
    linha: 'estampa', cor: 'marrom', fotoModelagem: 'oversized',
    generos: ['eletronica'], temas: ['equipamentos'], publicos: ['pra-dj'],
    novidade: true,
  },
  {
    id: 'the-devil-in-i',
    nome: 'The Devil in I',
    descricao: 'Figura mascarada, olhar fixo e tipografia pesada. Pra quem já cantou esse refrão a plenos pulmões.',
    imagem: img('the-devil-in-i'),
    linha: 'estampa', cor: 'preta', fotoModelagem: 'oversized',
    generos: ['metal'], temas: ['terror'], publicos: ['pra-quem-curte'],
    destaque: true, novidade: true,
  },
  {
    id: 'my-music-gives-life',
    nome: 'My Music Gives Life',
    descricao: 'Esqueleto de fone no ouvido e a frase que resume tudo: a música continua mesmo depois do fim.',
    imagem: img('my-music-gives-life'),
    linha: 'estampa', cor: 'preta', fotoModelagem: 'oversized',
    generos: ['rock', 'metal'], temas: ['frases', 'terror'], publicos: ['pra-dj', 'pra-quem-curte'],
    destaque: true, novidade: true,
  },
  {
    id: 'pedacinho-de-ceu',
    nome: 'Pedacinho de Céu',
    descricao: 'Casal de mortos-vivos em moldura de carta de tarô, com rosas e ossos. Romântico do jeito errado.',
    imagem: img('pedacinho-de-ceu'),
    linha: 'estampa', cor: 'preta', fotoModelagem: 'oversized',
    generos: ['rock'], temas: ['terror', 'humor'], publicos: ['pra-quem-curte'],
    destaque: true, novidade: true,
  },
  {
    id: 'michael-linha-do-tempo',
    nome: 'Michael Linha do Tempo',
    descricao: 'A trajetória do Rei do Pop em cinco silhuetas, do começo ao fim.',
    imagem: img('michael-linha-do-tempo'),
    linha: 'estampa', cor: 'branca', fotoModelagem: 'oversized',
    generos: ['pop'], temas: ['cultura-pop'], publicos: ['pra-quem-curte'],
    novidade: true, destaque: true,
  },
  {
    id: 'presidente-caveira',
    nome: 'Presidente Caveira',
    descricao: 'Ilustração em traço de gravura: uma caveira despachando no gabinete. Humor ácido em preto e branco.',
    imagem: img('presidente-caveira'),
    linha: 'estampa', cor: 'branca', fotoModelagem: 'oversized',
    generos: [], temas: ['terror', 'humor'], publicos: ['pra-quem-curte'],
    novidade: true,
  },
  {
    id: 'camisa-stereo-sound',
    nome: 'Stereo Sound',
    descricao: 'O ponteiro do VU e o espectro de frequência em degradê. Pra quem confia mais no ouvido do que no plugin.',
    imagem: img('camisa-stereo-sound'),
    linha: 'estampa', cor: 'preta', fotoModelagem: 'basica',
    generos: ['eletronica'], temas: ['equipamentos'], publicos: ['pra-produtor', 'pra-dj'],
    destaque: true,
  },
  {
    id: 'camisa-play-rewind-remember',
    nome: 'Play Rewind Remember',
    descricao: 'Fita cassete com pôr do sol retrô. Play, volta a fita e lembra.',
    imagem: img('camisa-play-rewind-remember'),
    linha: 'estampa', cor: 'preta', fotoModelagem: 'basica',
    generos: [], temas: ['equipamentos', 'frases'], publicos: ['pra-dj', 'pra-quem-curte'],
    destaque: true,
  },
  {
    id: 'camisa-cada-disco-conta-uma-historia',
    nome: 'Cada Disco Conta uma História',
    descricao: 'Vinil saindo da capa e uma frase que todo colecionador entende.',
    imagem: img('camisa-cada-disco-conta-uma-historia'),
    linha: 'estampa', cor: 'branca', fotoModelagem: 'basica',
    generos: [], temas: ['capas-de-disco', 'frases'], publicos: ['pra-dj', 'pra-quem-curte'],
    destaque: true,
  },
  {
    id: 'camisa-coracao-musical',
    nome: 'Coração Musical',
    descricao: 'Onda sonora que vira um coração de vinil. Minimalista, no peito.',
    imagem: img('camisa-coracao-musical'),
    linha: 'estampa', cor: 'branca', fotoModelagem: 'basica',
    generos: ['eletronica'], temas: ['equipamentos'], publicos: ['pra-produtor', 'pra-quem-curte'],
  },
  {
    id: 'camisa-dj-starscream',
    nome: 'DJ Starscream',
    descricao: 'Homenagem ao DJ mascarado mais barulhento do metal.',
    imagem: img('camisa-dj-starscream'),
    linha: 'estampa', cor: 'preta', fotoModelagem: 'basica',
    generos: ['metal', 'eletronica'], temas: [], publicos: ['pra-dj'],
  },
  {
    id: 'camisa-hybrid-theory',
    nome: 'Hybrid Theory',
    descricao: 'O soldado alado em vermelho e preto, de um dos discos que definiram os anos 2000.',
    imagem: img('camisa-hybrid-theory'),
    linha: 'estampa', cor: 'preta', fotoModelagem: 'basica',
    generos: ['rock', 'metal'], temas: ['capas-de-disco'], publicos: ['pra-quem-curte'],
    destaque: true,
  },
  {
    id: 'camisa-slipknot',
    nome: 'Slipknot',
    descricao: 'Arte em ciano e magenta com o logo clássico. Pra usar no próximo show.',
    imagem: img('camisa-slipknot'),
    linha: 'estampa', cor: 'preta', fotoModelagem: 'basica',
    generos: ['metal'], temas: [], publicos: ['pra-quem-curte'],
  },
  {
    id: 'camisa-left-behind-quadrinhos',
    nome: 'Left Behind Quadrinhos',
    descricao: 'Uma música inteira contada em quadrinhos.',
    imagem: img('camisa-left-behind-quadrinhos'),
    linha: 'estampa', cor: 'preta', fotoModelagem: 'basica',
    generos: ['metal'], temas: ['cultura-pop'], publicos: ['pra-quem-curte'],
  },
  {
    id: 'camisa-eyeless',
    nome: 'Eyeless',
    descricao: 'Um olhar recortado e a frase em letra de bilhete. Estampa direta, sem excesso.',
    imagem: img('camisa-eyeless'),
    linha: 'estampa', cor: 'preta', fotoModelagem: 'basica',
    generos: ['metal'], temas: ['frases'], publicos: ['pra-quem-curte'],
  },
  {
    id: 'camisa-johnny-napalm',
    nome: 'Johnny Napalm',
    descricao: 'O punk de moicano que levou uma geração a querer tocar guitarra.',
    imagem: img('camisa-johnny-napalm'),
    linha: 'estampa', cor: 'preta', fotoModelagem: 'basica',
    generos: ['rock'], temas: ['games'], publicos: ['pra-musico'],
  },
  {
    id: 'camisa-guitar-hero-angel-branca',
    nome: 'Guitar Hero Angel',
    descricao: 'Esqueleto alado empunhando a guitarra, em traço preto sobre camisa branca.',
    imagem: img('camisa-guitar-hero-angel-branca'),
    linha: 'estampa', cor: 'branca', fotoModelagem: 'basica',
    generos: ['rock'], temas: ['games', 'equipamentos'], publicos: ['pra-musico'],
  },
  {
    id: 'camisa-eyes',
    nome: 'Eyes',
    descricao: 'Detalhe pequeno no peito, pra quem prefere uma estampa discreta.',
    imagem: img('camisa-eyes'),
    linha: 'estampa', cor: 'preta', fotoModelagem: 'basica',
    generos: ['rock'], temas: ['games'], publicos: ['pra-quem-curte'],
  },
  {
    id: 'macacao-slipknot-25th',
    nome: 'Macacão Slipknot 25th',
    descricao: 'Macacão vermelho com código de barras nas costas e detalhes nas mangas e pernas. Feito sob encomenda.',
    imagem: img('macacao-slipknot-25th'),
    linha: 'macacao', cor: 'vermelha', preco: 500,
    generos: ['metal'], temas: ['cultura-pop'], publicos: ['pra-musico', 'pra-quem-curte'],
  },
  {
    id: 'macacao-slipknot-branco-dynamo',
    nome: 'Macacão Slipknot Branco Dynamo',
    descricao: 'Versão branca com detalhes em vermelho. Feito sob encomenda.',
    imagem: img('macacao-slipknot-branco-dynamo'),
    linha: 'macacao', cor: 'branca', preco: 500,
    generos: ['metal'], temas: ['cultura-pop'], publicos: ['pra-musico', 'pra-quem-curte'],
  },
  {
    id: 'macacao-slipknot-cinza-turne-europa',
    nome: 'Macacão Slipknot Cinza Turnê Europa',
    descricao: 'Versão cinza inspirada na turnê europeia. Feito sob encomenda.',
    imagem: img('macacao-slipknot-cinza-turne-europa'),
    linha: 'macacao', cor: 'cinza', preco: 500,
    generos: ['metal'], temas: ['cultura-pop'], publicos: ['pra-musico', 'pra-quem-curte'],
  },
];

export const estampasDaTag = (slug: string) =>
  ESTAMPAS.filter((e) => [...e.generos, ...e.temas, ...e.publicos].includes(slug));
