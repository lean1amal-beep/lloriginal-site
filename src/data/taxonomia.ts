/**
 * Como o catálogo é organizado: por música (como o cliente pensa),
 * e não por modelo de camisa (como o lojista pensa).
 *
 * Cada item vira um filtro em /estampas/ e, se tiver ao menos uma estampa,
 * uma página própria em /camisetas/<slug>/ (boa pra aparecer no Google).
 */

export type Tag = { slug: string; rotulo: string; titulo: string; intro: string };
export type Eixo = 'generos' | 'temas' | 'publicos';

export const TAXONOMIA: Record<Eixo, { nome: string; tags: Tag[] }> = {
  generos: {
    nome: 'Gênero / cena',
    tags: [
      { slug: 'rock', rotulo: 'Rock', titulo: 'Camisetas de rock', intro: 'Estampas pra quem cresceu com guitarra alta e ainda vai a show.' },
      { slug: 'metal', rotulo: 'Metal', titulo: 'Camisetas de metal', intro: 'Peso, máscara e barulho. Estampas pra quem vive o metal de verdade.' },
      { slug: 'emo', rotulo: 'Emo', titulo: 'Camisetas de emo', intro: 'Pra quem sabe todas as letras de cor e não tem vergonha disso.' },
      { slug: 'hardcore', rotulo: 'Hardcore', titulo: 'Camisetas de hardcore', intro: 'Rápido, alto e sem frescura.' },
      { slug: 'hip-hop', rotulo: 'Hip hop', titulo: 'Camisetas de hip hop', intro: 'Do boom bap ao trap, estampas pra cultura hip hop.' },
      { slug: 'eletronica', rotulo: 'Eletrônica', titulo: 'Camisetas de música eletrônica', intro: 'Pra pista, pro estúdio e pra quem vive de BPM.' },
      { slug: 'pop', rotulo: 'Pop', titulo: 'Camisetas de pop', intro: 'Os ícones que todo mundo conhece.' },
    ],
  },
  temas: {
    nome: 'Tema',
    tags: [
      { slug: 'capas-de-disco', rotulo: 'Capas de disco', titulo: 'Camisetas de capa de disco', intro: 'Discos que marcaram época, virados estampa.' },
      { slug: 'equipamentos', rotulo: 'Equipamentos', titulo: 'Camisetas de equipamentos de som', intro: 'Fita, VU, toca-disco: as ferramentas de quem faz música.' },
      { slug: 'frases', rotulo: 'Frases', titulo: 'Camisetas com frases de música', intro: 'Letras e frases pra vestir.' },
      { slug: 'humor', rotulo: 'Humor', titulo: 'Camisetas de humor musical', intro: 'Piada interna de quem é da cena.' },
      { slug: 'terror', rotulo: 'Terror', titulo: 'Camisetas de terror', intro: 'Caveira, diabo e todo o imaginário sombrio do rock.' },
      { slug: 'games', rotulo: 'Games', titulo: 'Camisetas de games musicais', intro: 'Pra quem aprendeu a tocar no controle de plástico.' },
      { slug: 'cultura-pop', rotulo: 'Cultura pop', titulo: 'Camisetas de cultura pop', intro: 'Ícones, quadrinhos e referências que todo fã reconhece.' },
    ],
  },
  publicos: {
    nome: 'Pra quem',
    tags: [
      { slug: 'pra-musico', rotulo: 'Quem toca', titulo: 'Camisetas pra músico', intro: 'Feitas por quem também sobe no palco.' },
      { slug: 'pra-dj', rotulo: 'Quem discoteca', titulo: 'Camisetas pra DJ', intro: 'Feitas por DJ, pra DJ.' },
      { slug: 'pra-produtor', rotulo: 'Quem produz', titulo: 'Camisetas pra produtor musical', intro: 'Pra quem passa a madrugada no estúdio.' },
      { slug: 'pra-quem-curte', rotulo: 'Quem só curte', titulo: 'Camisetas pra quem ama música', intro: 'Não precisa tocar nada. Basta viver música.' },
    ],
  },
};

export const todasTags = () =>
  (Object.keys(TAXONOMIA) as Eixo[]).flatMap((eixo) => TAXONOMIA[eixo].tags.map((t) => ({ ...t, eixo })));

export const tagPorSlug = (slug: string) => todasTags().find((t) => t.slug === slug);
