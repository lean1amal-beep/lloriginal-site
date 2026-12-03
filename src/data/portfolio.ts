/**
 * PORTFÓLIO DE ENCOMENDAS (bandas, artistas, eventos)
 *
 * Foto de cliente usando a peça é o conteúdo que mais vende.
 * Coloque a foto em public/portfolio/<arquivo>.webp (ou .jpg) e adicione um item.
 * - destaque: aparece também na página inicial.
 * - credito: crédito do fotógrafo, quando houver.
 * Enquanto a lista estiver vazia, a seção some do site.
 */
export type Trabalho = {
  cliente?: string;
  tipo: string;
  imagem: string;
  alt: string;
  largura: number;
  altura: number;
  pecas?: number;
  credito?: string;
  destaque?: boolean;
};

export const PORTFOLIO: Trabalho[] = [
  {
    cliente: 'DJ Brinquinho',
    tipo: 'Estampa Technics · Baile do Brinquinho',
    imagem: '/portfolio/dj-brinquinho.webp',
    alt: 'DJ Brinquinho sorrindo atrás da controladora, vestindo camisa marrom com estampa Technics feita pela LL',
    largura: 628, altura: 820,
    destaque: true,
  },
  {
    tipo: 'Infantil · camisa de fã (Katseye)',
    imagem: '/portfolio/katseye-infantil.webp',
    alt: 'Criança fazendo sinal de paz e amor, vestindo camisa infantil preta com estampa vermelha da Daniela, do Katseye, feita pela LL. Rosto desfocado.',
    largura: 960, altura: 1280,
    destaque: true,
  },
  {
    tipo: 'Merch de banda · no palco',
    imagem: '/portfolio/spell-garden-palco.webp',
    alt: 'Baixista no palco vestindo a camisa da banda feita pela LL',
    largura: 1080, altura: 1445,
    credito: 'Foto: @_erikamarcondi',
    destaque: true,
  },
  {
    tipo: 'Merch · oversized com estampa nas costas',
    imagem: '/portfolio/cliente-costas.webp',
    alt: 'Cliente de costas vestindo camisa preta oversized com pintura de anjo colorida e frase em letra gótica',
    largura: 716, altura: 834,
    destaque: true,
  },
  {
    tipo: 'Merch · oversized com detalhe no peito',
    imagem: '/portfolio/cliente-frente.webp',
    alt: 'Cliente de frente vestindo camisa preta oversized com pequeno logo branco no peito',
    largura: 300, altura: 402,
  },
  {
    tipo: 'Encomenda personalizada · saindo da prensa',
    imagem: '/portfolio/avenged.webp',
    alt: 'Camisa preta com estampa branca de banda recém-saída da prensa térmica',
    largura: 1080, altura: 1310,
    destaque: true,
  },
  {
    tipo: 'Merch de banda · frente e costas',
    imagem: '/portfolio/spell-garden-merch.webp',
    alt: 'Duas camisas pretas de merch de banda, com estampa grande nas costas e logo no peito',
    largura: 720, altura: 495,
    destaque: true,
  },
  {
    tipo: 'Encomenda personalizada · saindo da prensa',
    imagem: '/portfolio/bmth.webp',
    alt: 'Camisa preta com logo de banda em branco sobre a prensa térmica',
    largura: 1125, altura: 1400,
    destaque: true,
  },
  {
    tipo: 'Encomenda personalizada · preta e branca',
    imagem: '/portfolio/prensa.webp',
    alt: 'Camisas personalizadas, uma preta e uma branca, ao lado da prensa térmica da LL',
    largura: 960, altura: 720,
  },
];
