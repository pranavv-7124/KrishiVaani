export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      chat_history: {
        Row: {
          category: string | null
          confidence_score: number | null
          conversation_id: string | null
          created_at: string
          helpful: boolean | null
          id: string
          question: string
          response: string
          user_id: string
        }
        Insert: {
          category?: string | null
          confidence_score?: number | null
          conversation_id?: string | null
          created_at?: string
          helpful?: boolean | null
          id?: string
          question: string
          response: string
          user_id: string
        }
        Update: {
          category?: string | null
          confidence_score?: number | null
          conversation_id?: string | null
          created_at?: string
          helpful?: boolean | null
          id?: string
          question?: string
          response?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_history_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          created_at: string
          id: string
          title: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          title?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          title?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      disease_detections: {
        Row: {
          confidence_score: number | null
          created_at: string
          crop_id: string | null
          detected_disease: string | null
          id: string
          image_url: string
          prevention_tips: string | null
          severity: string | null
          treatment_recommendations: string | null
          user_id: string
        }
        Insert: {
          confidence_score?: number | null
          created_at?: string
          crop_id?: string | null
          detected_disease?: string | null
          id?: string
          image_url: string
          prevention_tips?: string | null
          severity?: string | null
          treatment_recommendations?: string | null
          user_id: string
        }
        Update: {
          confidence_score?: number | null
          created_at?: string
          crop_id?: string | null
          detected_disease?: string | null
          id?: string
          image_url?: string
          prevention_tips?: string | null
          severity?: string | null
          treatment_recommendations?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "disease_detections_crop_id_fkey"
            columns: ["crop_id"]
            isOneToOne: false
            referencedRelation: "user_crops"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          farm_size: string | null
          farming_experience: string | null
          farming_type: string | null
          full_name: string | null
          has_weather_station: boolean | null
          id: string
          irrigation_method: string | null
          location: string | null
          onboarding_completed: boolean | null
          phone_number: string | null
          preferred_language: string | null
          preferred_units: string | null
          primary_crops: string[] | null
          selected_region: string | null
          skip_tutorial: boolean | null
          soil_type: string | null
          tutorial_step: number | null
          updated_at: string
          user_id: string
          username: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          farm_size?: string | null
          farming_experience?: string | null
          farming_type?: string | null
          full_name?: string | null
          has_weather_station?: boolean | null
          id?: string
          irrigation_method?: string | null
          location?: string | null
          onboarding_completed?: boolean | null
          phone_number?: string | null
          preferred_language?: string | null
          preferred_units?: string | null
          primary_crops?: string[] | null
          selected_region?: string | null
          skip_tutorial?: boolean | null
          soil_type?: string | null
          tutorial_step?: number | null
          updated_at?: string
          user_id: string
          username?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          farm_size?: string | null
          farming_experience?: string | null
          farming_type?: string | null
          full_name?: string | null
          has_weather_station?: boolean | null
          id?: string
          irrigation_method?: string | null
          location?: string | null
          onboarding_completed?: boolean | null
          phone_number?: string | null
          preferred_language?: string | null
          preferred_units?: string | null
          primary_crops?: string[] | null
          selected_region?: string | null
          skip_tutorial?: boolean | null
          soil_type?: string | null
          tutorial_step?: number | null
          updated_at?: string
          user_id?: string
          username?: string | null
        }
        Relationships: []
      }
      user_crops: {
        Row: {
          created_at: string
          crop_name: string
          expected_harvest: string | null
          field_location: string | null
          field_size: number | null
          growth_stage: string | null
          health_status: string | null
          id: string
          image_url: string | null
          notes: string | null
          planted_date: string | null
          updated_at: string
          user_id: string
          variety: string | null
        }
        Insert: {
          created_at?: string
          crop_name: string
          expected_harvest?: string | null
          field_location?: string | null
          field_size?: number | null
          growth_stage?: string | null
          health_status?: string | null
          id?: string
          image_url?: string | null
          notes?: string | null
          planted_date?: string | null
          updated_at?: string
          user_id: string
          variety?: string | null
        }
        Update: {
          created_at?: string
          crop_name?: string
          expected_harvest?: string | null
          field_location?: string | null
          field_size?: number | null
          growth_stage?: string | null
          health_status?: string | null
          id?: string
          image_url?: string | null
          notes?: string | null
          planted_date?: string | null
          updated_at?: string
          user_id?: string
          variety?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
