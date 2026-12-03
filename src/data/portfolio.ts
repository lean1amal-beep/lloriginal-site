/**
 * PORTFÓLIO DE ENCOMENDAS (bandas, coletivos, eventos)
 *
 * Foto de cliente usando a peça é o conteúdo que mais vende.
 * Coloque a foto em public/portfolio/<arquivo>.jpg e adicione um item.
 * Enquanto a lista estiver vazia, a seção some do site.
 *
 * Exemplo:
 *   { cliente: 'Nome da Banda', tipo: 'Merch de banda', pecas: 30, imagem: '/portfolio/banda.jpg' },
 */
export type Trabalho = { cliente: string; tipo: string; pecas?: number; imagem: string };

export const PORTFOLIO: Trabalho[] = [];
