
ALTER TABLE public.cases ADD COLUMN created_by uuid DEFAULT auth.uid();

-- Backfill existing rows with notary_id
UPDATE public.cases SET created_by = notary_id WHERE created_by IS NULL;

-- Make it non-nullable after backfill
ALTER TABLE public.cases ALTER COLUMN created_by SET NOT NULL;
