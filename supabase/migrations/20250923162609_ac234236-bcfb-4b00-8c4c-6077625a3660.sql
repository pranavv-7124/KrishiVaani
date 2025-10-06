-- Add onboarding and enhanced user data fields
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS selected_region TEXT,
ADD COLUMN IF NOT EXISTS farming_experience TEXT CHECK (farming_experience IN ('beginner', 'intermediate', 'expert')),
ADD COLUMN IF NOT EXISTS farming_type TEXT CHECK (farming_type IN ('traditional', 'organic', 'hydroponic', 'mixed')),
ADD COLUMN IF NOT EXISTS soil_type TEXT,
ADD COLUMN IF NOT EXISTS irrigation_method TEXT,
ADD COLUMN IF NOT EXISTS has_weather_station BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS preferred_units TEXT DEFAULT 'metric' CHECK (preferred_units IN ('metric', 'imperial')),
ADD COLUMN IF NOT EXISTS tutorial_step INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS skip_tutorial BOOLEAN DEFAULT FALSE;

-- Create table for user's crop monitoring
CREATE TABLE IF NOT EXISTS public.user_crops (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  crop_name TEXT NOT NULL,
  variety TEXT,
  planted_date DATE,
  expected_harvest DATE,
  field_location TEXT,
  field_size DECIMAL,
  growth_stage TEXT CHECK (growth_stage IN ('seedling', 'vegetative', 'flowering', 'fruiting', 'harvest')),
  health_status TEXT DEFAULT 'healthy' CHECK (health_status IN ('healthy', 'stressed', 'diseased', 'pest_damage')),
  notes TEXT,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on user_crops
ALTER TABLE public.user_crops ENABLE ROW LEVEL SECURITY;

-- Create policies for user_crops
CREATE POLICY "Users can view their own crops" 
ON public.user_crops 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own crops" 
ON public.user_crops 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own crops" 
ON public.user_crops 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own crops" 
ON public.user_crops 
FOR DELETE 
USING (auth.uid() = user_id);

-- Create trigger for automatic timestamp updates on user_crops
CREATE TRIGGER update_user_crops_updated_at
BEFORE UPDATE ON public.user_crops
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create table for storing user questions and AI responses
CREATE TABLE IF NOT EXISTS public.chat_history (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  response TEXT NOT NULL,
  category TEXT DEFAULT 'general' CHECK (category IN ('general', 'crop_care', 'disease', 'weather', 'government_schemes', 'market_prices')),
  confidence_score DECIMAL DEFAULT 0.0,
  helpful BOOLEAN,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on chat_history
ALTER TABLE public.chat_history ENABLE ROW LEVEL SECURITY;

-- Create policies for chat_history
CREATE POLICY "Users can view their own chat history" 
ON public.chat_history 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own chat entries" 
ON public.chat_history 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own chat entries" 
ON public.chat_history 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Create table for disease detection results
CREATE TABLE IF NOT EXISTS public.disease_detections (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  crop_id UUID REFERENCES public.user_crops(id) ON DELETE SET NULL,
  image_url TEXT NOT NULL,
  detected_disease TEXT,
  confidence_score DECIMAL DEFAULT 0.0,
  severity TEXT CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  treatment_recommendations TEXT,
  prevention_tips TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on disease_detections
ALTER TABLE public.disease_detections ENABLE ROW LEVEL SECURITY;

-- Create policies for disease_detections
CREATE POLICY "Users can view their own disease detections" 
ON public.disease_detections 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own disease detections" 
ON public.disease_detections 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own disease detections" 
ON public.disease_detections 
FOR UPDATE 
USING (auth.uid() = user_id);