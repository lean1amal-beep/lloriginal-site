/**
 * HERO DA PÁGINA INICIAL
 * ----------------------
 * A hero é um espaço de campanha: troque a arte, o título e os botões aqui,
 * sem mexer no layout.
 *
 * Pra colocar uma campanha (ex.: Natal):
 *   1. Suba as duas artes em public/hero/:
 *      - desktop: deitada (16:9, mínimo 1920px de largura), com o lado ESQUERDO livre pro texto;
 *      - mobile: 3:2 deitada (1080x726). No modo 'cheia' ela fica no topo, com título e um botão embaixo.
 *   2. Preencha CAMPANHA abaixo (copie o HERO_PADRAO e troque o que precisar).
 *   3. Pra voltar ao normal, deixe `CAMPANHA = null`.
 *
 * - foco: qual parte da imagem não pode ser cortada (CSS object-position, ex.: '50% 30%').
 * - modo 'direita': no desktop a foto ocupa só o lado direito (bom pra foto em pé).
 *   modo 'cheia': a arte cobre a tela inteira (bom pra arte de campanha 16:9).
 */
import { PRECO_PROPRIA, CONDICOES } from '../config';

const P = PRECO_PROPRIA;

export type Botao = { rotulo: string; href: string };
export type Hero = {
  /** Sem desktop/mobile a hero fica só no texto, sobre o preto. */
  desktop?: string;
  mobile?: string;
  alt?: string;
  modo: 'cheia' | 'direita' | 'limpa';
  focoDesktop?: string;
  focoMobile?: string;
  /** Textinho acima do título (ex.: "Natal LL"). Opcional. */
  etiqueta?: string;
  titulo: string;
  /** No máximo uma frase. */
  apoio: string;
  principal: Botao;
  secundario?: Botao;
  /** Crédito da foto, aparece pequeno no canto. */
  credito?: string;
};

export const HERO_PADRAO: Hero = {
  // Pessoa e cenário feitos com IA; a estampa é a arte real da Technics.
  // Pra voltar a ficar sem foto: tire desktop/mobile/alt/credito e use modo 'limpa'.
  desktop: '/hero/technics-desktop.webp',
  mobile: '/hero/technics-mobile.webp',
  alt: 'Homem numa loja de discos usando a camiseta Technics oversized marrom da LL',
  modo: 'cheia',
  focoDesktop: '70% 12%',
  focoMobile: '50% 0%',
  titulo: 'Camiseta pra quem ama a música.',
  apoio: 'Estampas prontas ou personalizadas, do jeito que você imaginou.',
  principal: { rotulo: 'Ver a Technics', href: '/estampas/camisa-technics/' },
  secundario: { rotulo: 'Todas as estampas', href: '/estampas/' },
  credito: 'Imagem criada com IA',
};

/**
 * Campanha da vez. `null` = hero padrão (HERO_PADRAO acima).
 * A de Natal 2026 saiu em 22/12: com 10 dias úteis de produção, não dava mais
 * pra prometer presente a tempo. O bloco inteiro está no histórico do git.
 */
export const CAMPANHA: Hero | null = null;

export const HERO: Hero = CAMPANHA ?? HERO_PADRAO;
