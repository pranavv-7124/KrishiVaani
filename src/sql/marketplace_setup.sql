-- Enable Row Level Security
ALTER DEFAULT PRIVILEGES REVOKE EXECUTE ON FUNCTIONS FROM public;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM public;

-- Create user profiles table
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT,
  location TEXT,
  state TEXT,
  user_type TEXT CHECK (user_type IN ('farmer', 'buyer')) NOT NULL,
  avatar_url TEXT,
  rating DECIMAL(3,2) DEFAULT 0.0,
  total_deals INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Create crop listings table
CREATE TABLE IF NOT EXISTS crop_listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
  crop_name TEXT NOT NULL,
  quantity_tons INTEGER NOT NULL,
  price_per_ton INTEGER NOT NULL, -- in paise
  quality_grade TEXT,
  harvest_date DATE,
  location TEXT NOT NULL,
  state TEXT NOT NULL,
  description TEXT,
  image_urls TEXT[],
  status TEXT CHECK (status IN ('active', 'sold', 'expired')) DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create buyer profiles table  
CREATE TABLE IF NOT EXISTS buyer_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
  company_name TEXT,
  speciality TEXT[],
  current_rate_per_ton INTEGER, -- in paise
  experience_years INTEGER,
  verified BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create chat conversations table
CREATE TABLE IF NOT EXISTS chat_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant1_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
  participant2_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
  crop_listing_id UUID REFERENCES crop_listings(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(participant1_id, participant2_id)
);

-- Create chat messages table
CREATE TABLE IF NOT EXISTS chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID REFERENCES chat_conversations(id) ON DELETE CASCADE,
  sender_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  message_type TEXT CHECK (message_type IN ('text', 'image', 'file')) DEFAULT 'text',
  file_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  read_at TIMESTAMP WITH TIME ZONE
);

-- Create deals/transactions table
CREATE TABLE IF NOT EXISTS deals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  crop_listing_id UUID REFERENCES crop_listings(id) ON DELETE SET NULL,
  farmer_id UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
  buyer_id UUID REFERENCES user_profiles(id) ON DELETE SET NULL,
  quantity_tons INTEGER NOT NULL,
  agreed_price_per_ton INTEGER NOT NULL, -- in paise
  total_amount INTEGER NOT NULL, -- in paise
  status TEXT CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')) DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE
);

-- Enable RLS on all tables
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE crop_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE buyer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE deals ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- User profiles: Users can read all profiles, but only update their own
CREATE POLICY "Public profiles are viewable by everyone" ON user_profiles
  FOR SELECT USING (true);

CREATE POLICY "Users can create their own profile" ON user_profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile" ON user_profiles
  FOR UPDATE USING (auth.uid() = user_id);

-- Crop listings: Anyone can view active listings, only farmers can create/update their own
CREATE POLICY "Active crop listings are viewable by everyone" ON crop_listings
  FOR SELECT USING (status = 'active');

CREATE POLICY "Farmers can create their own crop listings" ON crop_listings
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE user_profiles.user_id = auth.uid() 
      AND user_profiles.user_type = 'farmer'
      AND user_profiles.id = farmer_id
    )
  );

CREATE POLICY "Farmers can update their own crop listings" ON crop_listings
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE user_profiles.user_id = auth.uid() 
      AND user_profiles.id = farmer_id
    )
  );

-- Buyer profiles: Anyone can view, only buyers can create/update their own
CREATE POLICY "Buyer profiles are viewable by everyone" ON buyer_profiles
  FOR SELECT USING (true);

CREATE POLICY "Buyers can create their own buyer profile" ON buyer_profiles
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE user_profiles.user_id = auth.uid() 
      AND user_profiles.user_type = 'buyer'
      AND user_profiles.id = user_id
    )
  );

CREATE POLICY "Buyers can update their own buyer profile" ON buyer_profiles
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE user_profiles.user_id = auth.uid() 
      AND user_profiles.id = user_id
    )
  );

-- Chat conversations: Users can view conversations they are part of
CREATE POLICY "Users can view their own conversations" ON chat_conversations
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE user_profiles.user_id = auth.uid() 
      AND (user_profiles.id = participant1_id OR user_profiles.id = participant2_id)
    )
  );

CREATE POLICY "Users can create conversations" ON chat_conversations
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE user_profiles.user_id = auth.uid() 
      AND (user_profiles.id = participant1_id OR user_profiles.id = participant2_id)
    )
  );

-- Chat messages: Users can view messages in conversations they are part of
CREATE POLICY "Users can view messages in their conversations" ON chat_messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM chat_conversations cc
      JOIN user_profiles up ON up.user_id = auth.uid()
      WHERE cc.id = conversation_id 
      AND (cc.participant1_id = up.id OR cc.participant2_id = up.id)
    )
  );

CREATE POLICY "Users can send messages in their conversations" ON chat_messages
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM chat_conversations cc
      JOIN user_profiles up ON up.user_id = auth.uid()
      WHERE cc.id = conversation_id 
      AND (cc.participant1_id = up.id OR cc.participant2_id = up.id)
      AND up.id = sender_id
    )
  );

-- Deals: Users can view deals they are part of
CREATE POLICY "Users can view their own deals" ON deals
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE user_profiles.user_id = auth.uid() 
      AND (user_profiles.id = farmer_id OR user_profiles.id = buyer_id)
    )
  );

CREATE POLICY "Users can create deals" ON deals
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles 
      WHERE user_profiles.user_id = auth.uid() 
      AND (user_profiles.id = farmer_id OR user_profiles.id = buyer_id)
    )
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON user_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_profiles_type ON user_profiles(user_type);
CREATE INDEX IF NOT EXISTS idx_crop_listings_farmer_id ON crop_listings(farmer_id);
CREATE INDEX IF NOT EXISTS idx_crop_listings_status ON crop_listings(status);
CREATE INDEX IF NOT EXISTS idx_crop_listings_state ON crop_listings(state);
CREATE INDEX IF NOT EXISTS idx_chat_conversations_participants ON chat_conversations(participant1_id, participant2_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_conversation_id ON chat_messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_created_at ON chat_messages(created_at);
CREATE INDEX IF NOT EXISTS idx_deals_farmer_id ON deals(farmer_id);
CREATE INDEX IF NOT EXISTS idx_deals_buyer_id ON deals(buyer_id);

-- Create functions for updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON user_profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_crop_listings_updated_at BEFORE UPDATE ON crop_listings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_buyer_profiles_updated_at BEFORE UPDATE ON buyer_profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_chat_conversations_updated_at BEFORE UPDATE ON chat_conversations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();