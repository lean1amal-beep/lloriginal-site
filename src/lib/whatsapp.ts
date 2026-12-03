import { SITE } from '../config';

/** Link wa.me com mensagem já escrita. */
export const waLink = (mensagem: string) =>
  `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(mensagem)}`;

export const MSG = {
  geral: 'Oi, LL! Vim pelo site e queria tirar uma dúvida.',
  orcamento: 'Oi, LL! Quero fazer um orçamento de camisa personalizada.',
  medidas: 'Oi, LL! Pode me mandar a tabela de medidas da modelagem ',
};
