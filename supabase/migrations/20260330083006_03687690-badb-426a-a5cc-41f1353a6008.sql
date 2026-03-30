
-- Enum types
CREATE TYPE public.app_role AS ENUM ('buyer', 'seller', 'notary', 'registry', 'admin');
CREATE TYPE public.case_status AS ENUM (
  'draft', 'waiting_buyer', 'waiting_seller', 'ready_for_notary',
  'notarized', 'submitted_registry', 'completed', 'rejected'
);
CREATE TYPE public.property_type AS ENUM ('apartment', 'house', 'studio', 'land', 'commercial');
CREATE TYPE public.participant_role AS ENUM ('buyer', 'seller');

-- Profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- User roles table (separate from profiles for security)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL,
  UNIQUE (user_id, role)
);

-- Properties table
CREATE TABLE public.properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parcel_number TEXT NOT NULL,
  address TEXT NOT NULL,
  size TEXT,
  property_type property_type NOT NULL DEFAULT 'apartment',
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Cases table
CREATE TABLE public.cases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_number TEXT NOT NULL UNIQUE,
  status case_status NOT NULL DEFAULT 'draft',
  notary_id UUID NOT NULL REFERENCES auth.users(id),
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  contract_date DATE NOT NULL DEFAULT CURRENT_DATE,
  price NUMERIC(15,2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'EUR',
  payment_method TEXT NOT NULL DEFAULT 'Bank Transfer',
  clausula_intabulandi BOOLEAN NOT NULL DEFAULT false,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Case participants
CREATE TABLE public.case_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES public.cases(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id),
  name TEXT NOT NULL,
  email TEXT,
  participant_role participant_role NOT NULL,
  id_number TEXT,
  address TEXT,
  signed BOOLEAN NOT NULL DEFAULT false,
  signed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Digital signatures
CREATE TABLE public.signatures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES public.cases(id) ON DELETE CASCADE,
  participant_id UUID NOT NULL REFERENCES public.case_participants(id) ON DELETE CASCADE,
  participant_name TEXT NOT NULL,
  participant_role TEXT NOT NULL,
  hash TEXT NOT NULL,
  signed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Audit trail
CREATE TABLE public.audit_trail (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES public.cases(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id),
  user_name TEXT NOT NULL,
  action TEXT NOT NULL,
  details TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Blockchain records
CREATE TABLE public.blockchain_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL UNIQUE REFERENCES public.cases(id) ON DELETE CASCADE,
  transaction_id TEXT NOT NULL,
  document_hash TEXT NOT NULL,
  block_number BIGINT,
  network TEXT NOT NULL DEFAULT 'Ethereum (Simulated)',
  verified BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_cases_status ON public.cases(status);
CREATE INDEX idx_cases_notary ON public.cases(notary_id);
CREATE INDEX idx_cases_contract_number ON public.cases(contract_number);
CREATE INDEX idx_participants_case ON public.case_participants(case_id);
CREATE INDEX idx_participants_user ON public.case_participants(user_id);
CREATE INDEX idx_audit_case ON public.audit_trail(case_id);
CREATE INDEX idx_signatures_case ON public.signatures(case_id);
CREATE INDEX idx_properties_parcel ON public.properties(parcel_number);

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_properties_updated_at BEFORE UPDATE ON public.properties
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_cases_updated_at BEFORE UPDATE ON public.cases
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Security definer function for role checks
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    NEW.email
  );
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'buyer');
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Row Level Security

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view all profiles" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own roles" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admins can manage roles" ON public.user_roles FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated users can view properties" ON public.properties FOR SELECT TO authenticated USING (true);
CREATE POLICY "Notaries can create properties" ON public.properties FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'notary') OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Notaries can update properties" ON public.properties FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'notary') OR public.has_role(auth.uid(), 'admin'));

ALTER TABLE public.cases ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view accessible cases" ON public.cases FOR SELECT TO authenticated
  USING (
    public.has_role(auth.uid(), 'notary') OR
    public.has_role(auth.uid(), 'registry') OR
    public.has_role(auth.uid(), 'admin') OR
    EXISTS (SELECT 1 FROM public.case_participants WHERE case_id = id AND user_id = auth.uid())
  );
CREATE POLICY "Notaries can create cases" ON public.cases FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'notary') OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Authorized users can update cases" ON public.cases FOR UPDATE TO authenticated
  USING (
    notary_id = auth.uid() OR
    public.has_role(auth.uid(), 'registry') OR
    public.has_role(auth.uid(), 'admin')
  );

ALTER TABLE public.case_participants ENABLE ROW LEVEL SECURITY;
CREATE POLICY "View participants for accessible cases" ON public.case_participants FOR SELECT TO authenticated
  USING (
    public.has_role(auth.uid(), 'notary') OR
    public.has_role(auth.uid(), 'registry') OR
    public.has_role(auth.uid(), 'admin') OR
    user_id = auth.uid() OR
    EXISTS (SELECT 1 FROM public.cases WHERE id = case_id AND notary_id = auth.uid())
  );
CREATE POLICY "Notaries can manage participants" ON public.case_participants FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'notary') OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Participants can update own record" ON public.case_participants FOR UPDATE TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'notary') OR public.has_role(auth.uid(), 'admin'));

ALTER TABLE public.signatures ENABLE ROW LEVEL SECURITY;
CREATE POLICY "View signatures" ON public.signatures FOR SELECT TO authenticated USING (true);
CREATE POLICY "Participants can sign" ON public.signatures FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.case_participants WHERE id = participant_id AND user_id = auth.uid()) OR
    public.has_role(auth.uid(), 'notary') OR
    public.has_role(auth.uid(), 'admin')
  );

ALTER TABLE public.audit_trail ENABLE ROW LEVEL SECURITY;
CREATE POLICY "View audit trail" ON public.audit_trail FOR SELECT TO authenticated USING (true);
CREATE POLICY "Create audit entries" ON public.audit_trail FOR INSERT TO authenticated WITH CHECK (true);

ALTER TABLE public.blockchain_records ENABLE ROW LEVEL SECURITY;
CREATE POLICY "View blockchain records" ON public.blockchain_records FOR SELECT TO authenticated USING (true);
CREATE POLICY "Notaries can create blockchain records" ON public.blockchain_records FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'notary') OR public.has_role(auth.uid(), 'admin'));
