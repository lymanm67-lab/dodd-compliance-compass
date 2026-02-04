-- Add extended invoice fields to expense_receipts table
ALTER TABLE public.expense_receipts 
ADD COLUMN IF NOT EXISTS amount_due numeric,
ADD COLUMN IF NOT EXISTS amount_paid numeric,
ADD COLUMN IF NOT EXISTS balance_due numeric,
ADD COLUMN IF NOT EXISTS due_date date,
ADD COLUMN IF NOT EXISTS account_number text,
ADD COLUMN IF NOT EXISTS invoice_number text,
ADD COLUMN IF NOT EXISTS po_number text,
ADD COLUMN IF NOT EXISTS payment_terms text,
ADD COLUMN IF NOT EXISTS line_items jsonb;