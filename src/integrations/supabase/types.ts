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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      alerts: {
        Row: {
          building_id: string
          created_at: string
          created_by: string
          id: string
          kind: string
          message: string
          resolved: boolean
          severity: string
          source_id: string | null
        }
        ComputedFields: never
        Insert: {
          building_id: string
          created_at?: string
          created_by: string
          id?: string
          kind: string
          message: string
          resolved?: boolean
          severity: string
          source_id?: string | null
        }
        Update: {
          building_id?: string
          created_at?: string
          created_by?: string
          id?: string
          kind?: string
          message?: string
          resolved?: boolean
          severity?: string
          source_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "alerts_building_id_fkey"
            columns: ["building_id"]
            isOneToOne: false
            referencedRelation: "buildings"
            referencedColumns: ["id"]
          },
        ]
      }
      assessments: {
        Row: {
          building_id: string
          created_at: string
          created_by: string
          humidity: number | null
          id: string
          image_id: string | null
          language: string
          limitations: string | null
          model: string
          observations: NonNullable<Json>
          possible_causes: NonNullable<Json>
          recommendations: NonNullable<Json>
          severity: string
          summary: string
          temperature: number | null
        }
        ComputedFields: never
        Insert: {
          building_id: string
          created_at?: string
          created_by: string
          humidity?: number | null
          id?: string
          image_id?: string | null
          language?: string
          limitations?: string | null
          model: string
          observations?: NonNullable<Json>
          possible_causes?: NonNullable<Json>
          recommendations?: NonNullable<Json>
          severity: string
          summary: string
          temperature?: number | null
        }
        Update: {
          building_id?: string
          created_at?: string
          created_by?: string
          humidity?: number | null
          id?: string
          image_id?: string | null
          language?: string
          limitations?: string | null
          model?: string
          observations?: NonNullable<Json>
          possible_causes?: NonNullable<Json>
          recommendations?: NonNullable<Json>
          severity?: string
          summary?: string
          temperature?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "assessments_building_id_fkey"
            columns: ["building_id"]
            isOneToOne: false
            referencedRelation: "buildings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessments_image_id_fkey"
            columns: ["image_id"]
            isOneToOne: false
            referencedRelation: "building_images"
            referencedColumns: ["id"]
          },
        ]
      }
      building_images: {
        Row: {
          building_id: string
          created_at: string
          id: string
          public_url: string | null
          storage_path: string
          taken_at: string
          uploaded_by: string
          wall_label: string | null
        }
        ComputedFields: never
        Insert: {
          building_id: string
          created_at?: string
          id?: string
          public_url?: string | null
          storage_path: string
          taken_at?: string
          uploaded_by: string
          wall_label?: string | null
        }
        Update: {
          building_id?: string
          created_at?: string
          id?: string
          public_url?: string | null
          storage_path?: string
          taken_at?: string
          uploaded_by?: string
          wall_label?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "building_images_building_id_fkey"
            columns: ["building_id"]
            isOneToOne: false
            referencedRelation: "buildings"
            referencedColumns: ["id"]
          },
        ]
      }
      buildings: {
        Row: {
          area: string
          cover_image_url: string | null
          created_at: string
          created_by: string | null
          history_ar: string | null
          history_en: string | null
          id: string
          lat: number
          lng: number
          materials_ar: string | null
          materials_en: string | null
          name_ar: string
          name_en: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          area?: string
          cover_image_url?: string | null
          created_at?: string
          created_by?: string | null
          history_ar?: string | null
          history_en?: string | null
          id?: string
          lat: number
          lng: number
          materials_ar?: string | null
          materials_en?: string | null
          name_ar: string
          name_en: string
          status?: string
          updated_at?: string
        }
        Update: {
          area?: string
          cover_image_url?: string | null
          created_at?: string
          created_by?: string | null
          history_ar?: string | null
          history_en?: string | null
          id?: string
          lat?: number
          lng?: number
          materials_ar?: string | null
          materials_en?: string | null
          name_ar?: string
          name_en?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      comparisons: {
        Row: {
          after_image_id: string
          before_image_id: string
          building_id: string
          changes: NonNullable<Json>
          created_at: string
          created_by: string
          description: string
          id: string
          language: string
          model: string
          trend: string
        }
        ComputedFields: never
        Insert: {
          after_image_id: string
          before_image_id: string
          building_id: string
          changes?: NonNullable<Json>
          created_at?: string
          created_by: string
          description: string
          id?: string
          language?: string
          model: string
          trend: string
        }
        Update: {
          after_image_id?: string
          before_image_id?: string
          building_id?: string
          changes?: NonNullable<Json>
          created_at?: string
          created_by?: string
          description?: string
          id?: string
          language?: string
          model?: string
          trend?: string
        }
        Relationships: [
          {
            foreignKeyName: "comparisons_after_image_id_fkey"
            columns: ["after_image_id"]
            isOneToOne: false
            referencedRelation: "building_images"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comparisons_before_image_id_fkey"
            columns: ["before_image_id"]
            isOneToOne: false
            referencedRelation: "building_images"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comparisons_building_id_fkey"
            columns: ["building_id"]
            isOneToOne: false
            referencedRelation: "buildings"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string | null
          id: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          id?: string
        }
        Relationships: []
      }
      saved_buildings: {
        Row: {
          building_id: string
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          building_id: string
          created_at?: string
          user_id: string
        }
        Update: {
          building_id?: string
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_buildings_building_id_fkey"
            columns: ["building_id"]
            isOneToOne: false
            referencedRelation: "buildings"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      weather_snapshots: {
        Row: {
          building_id: string
          captured_at: string
          created_by: string
          humidity: number | null
          id: string
          precipitation: number | null
          temperature: number | null
        }
        ComputedFields: never
        Insert: {
          building_id: string
          captured_at?: string
          created_by: string
          humidity?: number | null
          id?: string
          precipitation?: number | null
          temperature?: number | null
        }
        Update: {
          building_id?: string
          captured_at?: string
          created_by?: string
          humidity?: number | null
          id?: string
          precipitation?: number | null
          temperature?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "weather_snapshots_building_id_fkey"
            columns: ["building_id"]
            isOneToOne: false
            referencedRelation: "buildings"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "contributor"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "contributor"],
    },
  },
} as const
