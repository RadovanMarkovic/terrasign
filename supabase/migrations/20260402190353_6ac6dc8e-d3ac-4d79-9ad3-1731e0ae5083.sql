
-- Allow registry officers to insert blockchain records
DROP POLICY IF EXISTS "Notaries can create blockchain records" ON public.blockchain_records;
CREATE POLICY "Authorized users can create blockchain records"
ON public.blockchain_records FOR INSERT TO authenticated
WITH CHECK (
  has_role(auth.uid(), 'notary'::app_role)
  OR has_role(auth.uid(), 'registry'::app_role)
  OR has_role(auth.uid(), 'admin'::app_role)
);
