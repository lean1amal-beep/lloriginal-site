/**
 * FEEDBACKS DE CLIENTES
 * Sem nomes, fotos ou números. Só o texto e um contexto curto.
 */
export type Feedback = { texto: string; contexto: string };

export const FEEDBACKS: Feedback[] = [
  {
    texto: 'Nem montamos a banca pra vender e mesmo assim vendemos 5 camisas. Geral curtiu.',
    contexto: 'Banda · merch pro show',
  },
  {
    texto: 'Gratidão pela peita brabíssima e pelo trabalho insano!',
    contexto: 'Banda · merch personalizado',
  },
  {
    texto: 'Cheirosa, qualidade ótima, confortável, chegou super rápido.',
    contexto: 'Cliente',
  },
  {
    texto: 'Chegou certinho. Gostei dessa camisa, malha boa, tá cheirosinha também. Valeu!',
    contexto: 'Cliente · entrega no Rio',
  },
  {
    texto: 'Demos uma de presente pra um amigo que trabalhava com moda e ele foi só elogios.',
    contexto: 'Banda · merch pro show',
  },
  {
    texto: 'Blusas aprovadas!',
    contexto: 'Encomenda personalizada',
  },
  {
    texto: 'Galera pagou de boa. Ninguém reclamou.',
    contexto: 'Banda · revendendo no show',
  },
  {
    texto: 'Chegou cheirosíssima ❤',
    contexto: 'Cliente · entrega no Rio',
  },
];

/**
 * PRINTS DO WHATSAPP (prova social da home)
 * Imagens em public/feedbacks/, já com nome, foto e número escondidos.
 * Antes de subir um print novo: corte só a conversa e tape nome, foto e telefone.
 */
export type Print = { img: string; largura: number; altura: number; alt: string; legenda: string };

export const PRINTS: Print[] = [
  { img: '/feedbacks/banda-show.webp', largura: 720, altura: 900, legenda: 'Banda · camisas pro show',
    alt: 'Print do WhatsApp: "Galera usou no show. Trabalho ficou absurdo. Geral elogiou a qualidade, tanto do tecido, do corte da camisa, da estampa. Tudo 100%."' },
  { img: '/feedbacks/banda-vendeu.webp', largura: 720, altura: 900, legenda: 'Banda · merch vendido no show',
    alt: 'Print do WhatsApp: "Nem montamos a banca pra vender e mesmo assim vendemos 5 camisas. Geral curtiu. Galera pagou de boa, ninguém reclamou."' },
  { img: '/feedbacks/audio-malha.webp', largura: 720, altura: 900, legenda: 'Cliente · recebeu em casa',
    alt: 'Print de áudio transcrito no WhatsApp: "Chegou certinho? Pô, gostei dessa camisa, malha boa, está cheirosinha também. Valeu."' },
  { img: '/feedbacks/chegou-cheirosa.webp', largura: 720, altura: 900, legenda: 'Cliente · entrega no Rio',
    alt: 'Print do WhatsApp: a cliente avisa que chegou, manda uma figurinha feliz e diz que a camisa está cheirosíssima.' },
];
