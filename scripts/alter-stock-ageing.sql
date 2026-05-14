-- Inventory ageing support: add batch date and expiry date to stock
-- Run once on existing DB. New installs can add these columns to CREATE TABLE in db.sql.

ALTER TABLE stock
  ADD COLUMN IF NOT EXISTS batchdate DATE,
  ADD COLUMN IF NOT EXISTS expirydate DATE;

COMMENT ON COLUMN stock.batchdate IS 'Date of batch/receipt; used for ageing. Defaults to createdat::date when null.';
COMMENT ON COLUMN stock.expirydate IS 'Optional expiry date for FEFO/ageing.';
