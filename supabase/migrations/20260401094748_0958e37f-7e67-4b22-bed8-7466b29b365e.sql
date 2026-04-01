DROP POLICY IF EXISTS "Users can view accessible cases" ON public.cases;

CREATE POLICY "Users can view accessible cases"
ON public.cases
FOR SELECT
TO authenticated
USING (
  has_role(auth.uid(), 'notary'::app_role)
  OR has_role(auth.uid(), 'registry'::app_role)
  OR has_role(auth.uid(), 'admin'::app_role)
  OR (EXISTS (
    SELECT 1 FROM case_participants
    WHERE case_participants.case_id = cases.id
      AND case_participants.user_id = auth.uid()
  ))
);