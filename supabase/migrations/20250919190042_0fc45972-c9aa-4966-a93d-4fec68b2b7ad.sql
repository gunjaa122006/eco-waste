-- Create profiles table for user data
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  credits INTEGER NOT NULL DEFAULT 0,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create workers table
CREATE TABLE public.workers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  price_steel DECIMAL(10,2) NOT NULL,
  price_plastic DECIMAL(10,2) NOT NULL,
  price_paper DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create complaints table
CREATE TABLE public.complaints (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  description TEXT NOT NULL,
  photo TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'assigned', 'completed')),
  assigned_worker_id UUID REFERENCES public.workers(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create reports table
CREATE TABLE public.reports (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  complaint_id UUID NOT NULL REFERENCES public.complaints(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'reviewed')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create redeem codes table
CREATE TABLE public.redeem_codes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  code TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.redeem_codes ENABLE ROW LEVEL SECURITY;

-- Create function to check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin(user_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE user_id = user_uuid AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Profiles policies
CREATE POLICY "Users can view their own profile" 
ON public.profiles FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile" 
ON public.profiles FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile" 
ON public.profiles FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all profiles" 
ON public.profiles FOR ALL 
USING (public.is_admin(auth.uid()));

-- Workers policies (public read, admin write)
CREATE POLICY "Anyone can view workers" 
ON public.workers FOR SELECT 
USING (true);

CREATE POLICY "Admins can manage workers" 
ON public.workers FOR ALL 
USING (public.is_admin(auth.uid()));

-- Complaints policies
CREATE POLICY "Users can view their own complaints" 
ON public.complaints FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create complaints" 
ON public.complaints FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own complaints" 
ON public.complaints FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all complaints" 
ON public.complaints FOR SELECT 
USING (public.is_admin(auth.uid()));

CREATE POLICY "Admins can update all complaints" 
ON public.complaints FOR UPDATE 
USING (public.is_admin(auth.uid()));

-- Reports policies
CREATE POLICY "Users can view their own reports" 
ON public.reports FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create reports" 
ON public.reports FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all reports" 
ON public.reports FOR SELECT 
USING (public.is_admin(auth.uid()));

CREATE POLICY "Admins can update all reports" 
ON public.reports FOR UPDATE 
USING (public.is_admin(auth.uid()));

-- Redeem codes policies
CREATE POLICY "Users can view their own redeem codes" 
ON public.redeem_codes FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create redeem codes" 
ON public.redeem_codes FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all redeem codes" 
ON public.redeem_codes FOR SELECT 
USING (public.is_admin(auth.uid()));

-- Insert some sample workers
INSERT INTO public.workers (name, phone, price_steel, price_plastic, price_paper) VALUES
('Ahmed Hassan', '+1-555-0101', 12.00, 8.00, 5.00),
('Maria Santos', '+1-555-0102', 10.00, 7.00, 4.00),
('David Kim', '+1-555-0103', 11.00, 9.00, 6.00),
('Sarah Johnson', '+1-555-0104', 13.00, 8.00, 5.00),
('Carlos Rodriguez', '+1-555-0105', 9.00, 6.00, 3.00);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_complaints_updated_at
BEFORE UPDATE ON public.complaints
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();