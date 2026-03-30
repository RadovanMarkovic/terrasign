
-- 1. Add case_id to properties (reverse the relationship)
ALTER TABLE public.properties ADD COLUMN case_id UUID REFERENCES public.cases(id) ON DELETE CASCADE;

-- 2. Migrate existing relationships: set properties.case_id from cases.property_id
UPDATE public.properties p SET case_id = c.id FROM public.cases c WHERE c.property_id = p.id;

-- 3. Drop the old property_id from cases
ALTER TABLE public.cases DROP COLUMN property_id;

-- 4. Add user_id to signatures for direct user reference
ALTER TABLE public.signatures ADD COLUMN user_id UUID REFERENCES auth.users(id);

-- Update signatures RLS to also allow signing via user_id
DROP POLICY "Participants can sign" ON public.signatures;
CREATE POLICY "Participants can sign" ON public.signatures FOR INSERT TO authenticated
  WITH CHECK (
    user_id = auth.uid() OR
    EXISTS (SELECT 1 FROM public.case_participants WHERE id = participant_id AND user_id = auth.uid()) OR
    public.has_role(auth.uid(), 'notary') OR
    public.has_role(auth.uid(), 'admin')
  );

-- 5. Create index on properties.case_id
CREATE INDEX idx_properties_case ON public.properties(case_id);
