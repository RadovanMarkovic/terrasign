CREATE OR REPLACE FUNCTION public.accessible_case_ids()
RETURNS SETOF uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT c.id FROM public.cases c
  WHERE (select auth.uid()) IS NOT NULL AND (
    c.created_by = (select auth.uid())
    OR c.notary_id = (select auth.uid())
    OR (select public.has_role((select auth.uid()), 'admin'::public.app_role))
    OR ((select public.has_role((select auth.uid()), 'registry'::public.app_role))
      AND c.status IN ('submitted_registry', 'completed', 'rejected'))
    OR c.id IN (
      SELECT cp.case_id FROM public.case_participants cp
      WHERE cp.user_id = (select auth.uid())
        OR (cp.user_id IS NULL AND lower(cp.email) = (
          SELECT lower(u.email) FROM auth.users u
          WHERE u.id = (select auth.uid()) AND u.email_confirmed_at IS NOT NULL
        ))
    )
  );
$$;
REVOKE ALL ON FUNCTION public.accessible_case_ids() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.accessible_case_ids() TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.is_case_participant(_user_id uuid, _case_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT _user_id = (select auth.uid()) AND EXISTS (
    SELECT 1 FROM public.case_participants cp
    WHERE cp.case_id = _case_id AND (
      cp.user_id = _user_id OR (cp.user_id IS NULL AND lower(cp.email) = (
        SELECT lower(u.email) FROM auth.users u
        WHERE u.id = _user_id AND u.email_confirmed_at IS NOT NULL
      ))
    )
  );
$$;
REVOKE ALL ON FUNCTION public.is_case_participant(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_case_participant(uuid, uuid) TO authenticated, service_role;

CREATE INDEX IF NOT EXISTS idx_cases_created_by ON public.cases (created_by);
CREATE INDEX IF NOT EXISTS idx_participants_email_unlinked ON public.case_participants (lower(email), case_id) WHERE user_id IS NULL;

ALTER POLICY "Users can view cases" ON public.cases TO authenticated USING (id IN (SELECT public.accessible_case_ids()));
ALTER POLICY "View participants for accessible cases" ON public.case_participants TO authenticated USING (case_id IN (SELECT public.accessible_case_ids()));
ALTER POLICY "Authenticated users can view properties" ON public.properties TO authenticated USING (case_id IN (SELECT public.accessible_case_ids()));
ALTER POLICY "View blockchain records" ON public.blockchain_records TO authenticated USING (case_id IN (SELECT public.accessible_case_ids()));
ALTER POLICY "View signatures" ON public.signatures TO authenticated USING (case_id IN (SELECT public.accessible_case_ids()));
ALTER POLICY "View audit trail" ON public.audit_trail TO authenticated USING (case_id IN (SELECT public.accessible_case_ids()));
ALTER POLICY "Users can view all profiles" ON public.profiles TO authenticated USING (
  user_id = (select auth.uid())
  OR (select public.has_role((select auth.uid()), 'admin'::public.app_role))
  OR user_id IN (SELECT c.notary_id FROM public.cases c)
  OR user_id IN (SELECT cp.user_id FROM public.case_participants cp WHERE cp.user_id IS NOT NULL)
);
COMMENT ON FUNCTION public.accessible_case_ids() IS 'Caller-scoped case read access; security definer avoids circular cases/participants RLS. Only verified auth email may match an unlinked participant.';