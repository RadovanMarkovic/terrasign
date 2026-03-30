ALTER TABLE public.cases 
  ADD COLUMN contract_text text,
  ADD COLUMN additional_consent_required boolean NOT NULL DEFAULT false,
  ADD COLUMN additional_consent_signed boolean NOT NULL DEFAULT false,
  ADD COLUMN additional_consent_signed_at timestamp with time zone;