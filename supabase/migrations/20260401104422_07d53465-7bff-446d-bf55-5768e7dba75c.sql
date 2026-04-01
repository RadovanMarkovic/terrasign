
DROP POLICY IF EXISTS "Authenticated users can insert cases" ON public.cases;

CREATE POLICY "Notaries and admins can insert cases"
ON public.cases FOR INSERT TO authenticated
WITH CHECK (
  has_role(auth.uid(), 'notary'::app_role)
  OR has_role(auth.uid(), 'admin'::app_role)
);
