
-- Fix permissive audit trail INSERT policy by requiring user_id match
DROP POLICY "Create audit entries" ON public.audit_trail;
CREATE POLICY "Create audit entries" ON public.audit_trail FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());
