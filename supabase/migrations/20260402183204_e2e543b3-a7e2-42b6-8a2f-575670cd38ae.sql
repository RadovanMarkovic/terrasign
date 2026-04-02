
-- Update is_case_participant to also check by email via profiles table
CREATE OR REPLACE FUNCTION public.is_case_participant(_user_id uuid, _case_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.case_participants cp
    WHERE cp.case_id = _case_id
      AND (
        cp.user_id = _user_id
        OR cp.email = (SELECT p.email FROM public.profiles p WHERE p.user_id = _user_id LIMIT 1)
      )
  );
$$;

-- Drop and recreate case_participants SELECT policy to also match by email
DROP POLICY IF EXISTS "View participants for accessible cases" ON public.case_participants;
CREATE POLICY "View participants for accessible cases"
ON public.case_participants
FOR SELECT TO authenticated
USING (
  user_id = auth.uid()
  OR email = (SELECT p.email FROM public.profiles p WHERE p.user_id = auth.uid() LIMIT 1)
  OR has_role(auth.uid(), 'notary'::app_role)
  OR has_role(auth.uid(), 'registry'::app_role)
  OR has_role(auth.uid(), 'admin'::app_role)
  OR is_case_notary(auth.uid(), case_id)
);

-- Also update case_participants UPDATE policy to allow matching by email
DROP POLICY IF EXISTS "Participants can update own record" ON public.case_participants;
CREATE POLICY "Participants can update own record"
ON public.case_participants
FOR UPDATE TO authenticated
USING (
  user_id = auth.uid()
  OR email = (SELECT p.email FROM public.profiles p WHERE p.user_id = auth.uid() LIMIT 1)
  OR has_role(auth.uid(), 'notary'::app_role)
  OR has_role(auth.uid(), 'admin'::app_role)
);
