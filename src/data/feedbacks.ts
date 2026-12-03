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
