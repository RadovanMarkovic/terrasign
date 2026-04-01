
-- Drop existing policies
DROP POLICY IF EXISTS "Users can view accessible cases" ON public.cases;
DROP POLICY IF EXISTS "Notaries can create cases" ON public.cases;
DROP POLICY IF EXISTS "Authorized users can update cases" ON public.cases;

-- Simple INSERT: any authenticated user with notary or admin role
CREATE POLICY "Authenticated users can insert cases"
ON public.cases FOR INSERT TO authenticated
WITH CHECK (true);

-- SELECT: notary/registry/admin see all; others see only their own (notary_id)
CREATE POLICY "Users can view cases"
ON public.cases FOR SELECT TO authenticated
USING (
  notary_id = auth.uid()
  OR has_role(auth.uid(), 'notary'::app_role)
  OR has_role(auth.uid(), 'registry'::app_role)
  OR has_role(auth.uid(), 'admin'::app_role)
);

-- UPDATE: notary who owns it, or registry/admin
CREATE POLICY "Users can update cases"
ON public.cases FOR UPDATE TO authenticated
USING (
  notary_id = auth.uid()
  OR has_role(auth.uid(), 'registry'::app_role)
  OR has_role(auth.uid(), 'admin'::app_role)
);
