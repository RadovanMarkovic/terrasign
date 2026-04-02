
-- Create helper function to check if user is a participant in a case
CREATE OR REPLACE FUNCTION public.is_case_participant(_user_id uuid, _case_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.case_participants
    WHERE user_id = _user_id AND case_id = _case_id
  );
$$;

-- Create helper function to check if user is the notary for a case
CREATE OR REPLACE FUNCTION public.is_case_notary(_user_id uuid, _case_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.cases
    WHERE id = _case_id AND notary_id = _user_id
  );
$$;

-- Drop existing cases policies
DROP POLICY IF EXISTS "Users can view cases" ON public.cases;
DROP POLICY IF EXISTS "Notaries and admins can insert cases" ON public.cases;
DROP POLICY IF EXISTS "Users can update cases" ON public.cases;

-- Recreate cases SELECT: no subquery on case_participants
CREATE POLICY "Users can view cases" ON public.cases
FOR SELECT TO authenticated
USING (
  created_by = auth.uid()
  OR notary_id = auth.uid()
  OR has_role(auth.uid(), 'notary'::app_role)
  OR has_role(auth.uid(), 'registry'::app_role)
  OR has_role(auth.uid(), 'admin'::app_role)
  OR is_case_participant(auth.uid(), id)
);

-- Recreate cases INSERT
CREATE POLICY "Notaries and admins can insert cases" ON public.cases
FOR INSERT TO authenticated
WITH CHECK (
  has_role(auth.uid(), 'notary'::app_role)
  OR has_role(auth.uid(), 'admin'::app_role)
);

-- Recreate cases UPDATE
CREATE POLICY "Users can update cases" ON public.cases
FOR UPDATE TO authenticated
USING (
  notary_id = auth.uid()
  OR has_role(auth.uid(), 'registry'::app_role)
  OR has_role(auth.uid(), 'admin'::app_role)
);

-- Fix case_participants SELECT to avoid querying cases
DROP POLICY IF EXISTS "View participants for accessible cases" ON public.case_participants;
CREATE POLICY "View participants for accessible cases" ON public.case_participants
FOR SELECT TO authenticated
USING (
  user_id = auth.uid()
  OR has_role(auth.uid(), 'notary'::app_role)
  OR has_role(auth.uid(), 'registry'::app_role)
  OR has_role(auth.uid(), 'admin'::app_role)
  OR is_case_notary(auth.uid(), case_id)
);
