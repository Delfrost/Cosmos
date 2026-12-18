-- Review a backup and reconcile previously simulated settlements before applying.
-- Run once against the intended database during deployment.
BEGIN;
ALTER TABLE "Invoice" ALTER COLUMN "amount" TYPE DECIMAL(14,2) USING ROUND("amount"::numeric, 2);
ALTER TABLE "Invoice" ADD CONSTRAINT "Invoice_amount_positive" CHECK ("amount" > 0);
COMMIT;
