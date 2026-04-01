
CREATE OR REPLACE FUNCTION public.generate_contract_number()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  current_year text;
  next_seq int;
  result text;
BEGIN
  current_year := to_char(now(), 'YYYY');
  
  SELECT COALESCE(MAX(
    CAST(NULLIF(split_part(contract_number, '-', 3), '') AS int)
  ), 0) + 1
  INTO next_seq
  FROM public.cases
  WHERE contract_number LIKE 'CONTRACT-' || current_year || '-%';
  
  result := 'CONTRACT-' || current_year || '-' || LPAD(next_seq::text, 4, '0');
  RETURN result;
END;
$$;
