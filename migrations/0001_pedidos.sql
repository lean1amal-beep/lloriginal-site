-- Pedidos da LL Original.
--
-- Um pedido nasce com status 'criado' no momento em que o link de pagamento é
-- gerado, e vira 'pago' quando a InfinitePay confirma. Pedido que fica em
-- 'criado' é carrinho abandonado: a pessoa chegou até o pagamento e desistiu.
--
-- Pra criar: wrangler d1 execute ll-pedidos --remote --file=migrations/0001_pedidos.sql

CREATE TABLE IF NOT EXISTS pedidos (
  nsu            TEXT PRIMARY KEY,          -- número do pedido (LL-XXXX-ORIGEM-CUPOM)
  criado_em      TEXT NOT NULL,             -- ISO 8601, UTC
  pago_em        TEXT,                      -- preenchido quando confirma
  status         TEXT NOT NULL,             -- 'criado' | 'pago'
  total_cent     INTEGER NOT NULL,          -- total cobrado, em centavos
  frete_cent     INTEGER NOT NULL DEFAULT 0,
  frete_servico  TEXT,
  cep            TEXT,
  cupom          TEXT,
  origem         TEXT,                      -- ?v= do link do direct (qual vídeo trouxe)
  pecas          INTEGER NOT NULL DEFAULT 0,
  transacao      TEXT,                      -- transaction_nsu da InfinitePay
  forma          TEXT                       -- credit_card | pix
);

CREATE INDEX IF NOT EXISTS pedidos_criado  ON pedidos (criado_em);
CREATE INDEX IF NOT EXISTS pedidos_status  ON pedidos (status);
CREATE INDEX IF NOT EXISTS pedidos_origem  ON pedidos (origem);

-- Uma linha por peça do pedido. É daqui que sai o repasse de cada banda.
CREATE TABLE IF NOT EXISTS itens (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  pedido_nsu  TEXT NOT NULL REFERENCES pedidos (nsu) ON DELETE CASCADE,
  produto_id  TEXT NOT NULL,                -- id da estampa ou do produto da banda
  banda       TEXT,                         -- slug da banda, vazio se for estampa da LL
  nome        TEXT NOT NULL,
  modelagem   TEXT NOT NULL,
  tamanho     TEXT NOT NULL,
  qtd         INTEGER NOT NULL,
  preco_cent  INTEGER NOT NULL              -- preço unitário cheio, antes de combo/cupom
);

CREATE INDEX IF NOT EXISTS itens_pedido ON itens (pedido_nsu);
CREATE INDEX IF NOT EXISTS itens_banda  ON itens (banda);
