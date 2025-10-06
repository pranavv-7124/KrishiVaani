import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/components/ui/use-toast';

export interface CropListing {
  id: string;
  crop_name: string;
  quantity_tons: number;
  price_per_ton: number;
  quality_grade?: string;
  harvest_date?: string;
  location: string;
  state: string;
  description?: string;
  image_urls?: string[];
  status: 'active' | 'sold' | 'expired';
  farmer: {
    id: string;
    full_name: string;
    avatar_url?: string;
    rating: number;
  };
}

export interface BuyerProfile {
  id: string;
  company_name?: string;
  speciality?: string[];
  current_rate_per_ton?: number;
  experience_years?: number;
  verified: boolean;
  user_profile: {
    id: string;
    full_name: string;
    location?: string;
    phone?: string;
    avatar_url?: string;
    rating: number;
  };
}

export const useMarketplace = () => {
  const [cropListings, setCropListings] = useState<CropListing[]>([]);
  const [buyerProfiles, setBuyerProfiles] = useState<BuyerProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchCropListings = async () => {
    try {
      const { data, error } = await supabase
        .from('crop_listings')
        .select(`
          *,
          farmer:user_profiles!farmer_id (
            id,
            full_name,
            avatar_url,
            rating
          )
        `)
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCropListings(data || []);
    } catch (error) {
      console.error('Error fetching crop listings:', error);
      toast({
        title: "Error",
        description: "Failed to load crop listings",
        variant: "destructive",
      });
    }
  };

  const fetchBuyerProfiles = async () => {
    try {
      const { data, error } = await supabase
        .from('buyer_profiles')
        .select(`
          *,
          user_profile:user_profiles!user_id (
            id,
            full_name,
            location,
            phone,
            avatar_url,
            rating
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setBuyerProfiles(data || []);
    } catch (error) {
      console.error('Error fetching buyer profiles:', error);
      toast({
        title: "Error", 
        description: "Failed to load buyer profiles",
        variant: "destructive",
      });
    }
  };

  const createCropListing = async (listingData: Partial<CropListing>) => {
    try {
      const { data: userProfile } = await supabase
        .from('user_profiles')
        .select('id')
        .eq('user_id', (await supabase.auth.getUser()).data.user?.id)
        .single();

      if (!userProfile) throw new Error('User profile not found');

      const { data, error } = await supabase
        .from('crop_listings')
        .insert([{
          ...listingData,
          farmer_id: userProfile.id,
          price_per_ton: Math.round((listingData.price_per_ton || 0) * 100), // Convert to paise
        }])
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Success",
        description: "Crop listing created successfully!",
      });

      fetchCropListings(); // Refresh listings
      return data;
    } catch (error) {
      console.error('Error creating crop listing:', error);
      toast({
        title: "Error",
        description: "Failed to create crop listing",
        variant: "destructive",
      });
      throw error;
    }
  };

  const initiateChatWithUser = async (targetUserId: string, cropListingId?: string) => {
    try {
      const { data: currentUserProfile } = await supabase
        .from('user_profiles')
        .select('id')
        .eq('user_id', (await supabase.auth.getUser()).data.user?.id)
        .single();

      if (!currentUserProfile) throw new Error('Current user profile not found');

      // Check if conversation already exists
      const { data: existingConversation } = await supabase
        .from('chat_conversations')
        .select('id')
        .or(`and(participant1_id.eq.${currentUserProfile.id},participant2_id.eq.${targetUserId}),and(participant1_id.eq.${targetUserId},participant2_id.eq.${currentUserProfile.id})`)
        .single();

      let conversationId;

      if (existingConversation) {
        conversationId = existingConversation.id;
      } else {
        // Create new conversation
        const { data: newConversation, error } = await supabase
          .from('chat_conversations')
          .insert([{
            participant1_id: currentUserProfile.id,
            participant2_id: targetUserId,
            crop_listing_id: cropListingId,
          }])
          .select()
          .single();

        if (error) throw error;
        conversationId = newConversation.id;
      }

      // Navigate to chat page with conversation
      window.location.href = `/marketplace/chat?conversation=${conversationId}`;
    } catch (error) {
      console.error('Error initiating chat:', error);
      toast({
        title: "Error",
        description: "Failed to start chat",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchCropListings(), fetchBuyerProfiles()]);
      setLoading(false);
    };

    loadData();
  }, []);

  return {
    cropListings,
    buyerProfiles,
    loading,
    createCropListing,
    initiateChatWithUser,
    refreshData: () => {
      fetchCropListings();
      fetchBuyerProfiles();
    },
  };
};