CREATE OR REPLACE FUNCTION public.set_initial_role(_role app_role)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  -- Only allow public users to set buyer or seller roles
  IF _role NOT IN ('buyer', 'seller') THEN
    RAISE EXCEPTION 'Only buyer and seller roles can be self-assigned';
  END IF;
  
  UPDATE public.user_roles
  SET role = _role
  WHERE user_id = auth.uid();
END;
$$;