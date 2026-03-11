-- Create profiles table
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users NOT NULL PRIMARY KEY,
  role TEXT CHECK (role IN ('agent', 'client')) NOT NULL,
  firstname TEXT,
  lastname TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- Create properties table
CREATE TABLE public.properties (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  price NUMERIC NOT NULL,
  city TEXT NOT NULL,
  agent_id UUID REFERENCES public.profiles(id) NOT NULL,
  is_published BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- Properties Policies
CREATE POLICY "Anyone can view published properties"
  ON public.properties FOR SELECT
  USING (is_published = true);

CREATE POLICY "Agents can view all their own properties"
  ON public.properties FOR SELECT
  USING (auth.uid() = agent_id);

CREATE POLICY "Agents can create their own properties"
  ON public.properties FOR INSERT
  WITH CHECK (
    auth.uid() = agent_id AND 
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'agent')
  );

CREATE POLICY "Agents can update their own properties"
  ON public.properties FOR UPDATE
  USING (auth.uid() = agent_id);

CREATE POLICY "Agents can delete their own properties"
  ON public.properties FOR DELETE
  USING (auth.uid() = agent_id);

-- Function to handle new user profile creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, role, firstname, lastname)
  VALUES (new.id, COALESCE(new.raw_user_meta_data->>'role', 'client'), new.raw_user_meta_data->>'firstname', new.raw_user_meta_data->>'lastname');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- SEED DATA (Optional for testing)
-- Note: Profiles are usually created via Auth. For manual seeding, you need to insert into auth.users first.
-- Here are some properties assuming profiles exist (replace UUIDs with actual ones)
/*
INSERT INTO public.properties (title, description, price, city, agent_id, is_published)
VALUES 
('Villa de luxe', 'Magnifique villa avec vue mer', 1200000, 'Nice', 'AGENT_UUID_HERE', true),
('Appartement moderne', 'T3 rénové en plein centre', 450000, 'Lyon', 'AGENT_UUID_HERE', true),
('Studio étudiant', 'Idéal investissement', 120000, 'Montpellier', 'AGENT_UUID_HERE', false);
*/
