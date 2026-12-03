/**
 * PORTFÓLIO DE ENCOMENDAS (bandas, coletivos, eventos)
 *
 * Foto de cliente usando a peça é o conteúdo que mais vende.
 * Coloque a foto em public/portfolio/<arquivo>.jpg e adicione um item.
 * Enquanto a lista estiver vazia, a seção some do site.
 *
 * Exemplo:
 *   { tipo: 'Merch de banda', pecas: 30, imagem: '/portfolio/banda.jpg', alt: 'Descrição da foto' },
 */
export type Trabalho = { cliente?: string; tipo: string; pecas?: number; imagem: string; alt: string };

export const PORTFOLIO: Trabalho[] = [
  {
    tipo: 'Encomenda personalizada · saindo da prensa',
    imagem: '/portfolio/prensa.webp',
    alt: 'Camisas personalizadas, uma preta e uma branca, ao lado da prensa térmica da LL',
  },
];
